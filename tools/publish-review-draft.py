#!/usr/bin/env python3
"""Publish one prepared Holodeck draft through the existing Home writer.

No app entry, published-release pointer, audience expansion or native model input.
The existing Home catalog remains the only publication/version authority.
"""
import argparse
import fcntl
import hashlib
import json
import math
import os
from pathlib import Path
import re
import subprocess

HISTORY_LIMIT = 200 * 1024 * 1024
STAGE_LIMIT = 16 * 1024 * 1024
CREATION_FIELDS = {'schema', 'run', 'edition', 'sourceObservation', 'semanticSequence',
                   'sourceUnits', 'displayUnits', 'displayFromWorld', 'parts', 'entities',
                   'snapshotSha256', 'scenerySha256', 'authoredProjectionSha256', 'sceneSha256', 'scope'}
OPTIONAL_CREATION_FIELDS = {'excludedEnvironment', 'activity'}
ACTIVITY_BYTES = 16 * 1024
MAX_WORLD_ELEMENTS = json.loads((Path(__file__).resolve().parents[1] / 'src/world-capacity.json').read_text())['elements']


def closed(value, fields):
    return isinstance(value, dict) and set(value) == set(fields.split())


def integer(value, minimum=1, maximum=2**53-1):
    return type(value) is int and minimum <= value <= maximum


def coordinate(value):
    # Format bound, not the current engine's mutable creation-area policy.
    return type(value) in (int, float) and math.isfinite(value) and abs(value) <= 1000


def node_id(value):
    return isinstance(value, str) and re.fullmatch(r'node-[a-z0-9-]{1,40}', value) is not None


def valid_pin(pin):
    if not isinstance(pin, dict):
        return False
    artifact = pin.get('kind') == 'artifact_review'
    fields = 'kind tableId reviewId revision adapter' if artifact else 'tableId reportId revision'
    return (closed(pin, fields) and all(isinstance(v, str) and re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}', v) for v in pin.values())
            and (not artifact or pin['adapter'] in {'interactive_3d', 'video'}))


def valid_play(play):
    if not isinstance(play, dict) or set(play) not in [set('schema targets minContributors'.split()), set('schema targets minContributors requiredBridgeRaised'.split())]:
        return False
    return (play['schema'] == 'signal-garden/v1' and integer(play['minContributors'], 1, 8)
            and ('requiredBridgeRaised' not in play or type(play['requiredBridgeRaised']) is bool)
            and isinstance(play['targets'], list) and 1 <= len(play['targets']) <= 4
            and all(closed(t, 'x z radius color') and all(coordinate(t[k]) for k in ['x', 'z', 'radius'])
                    and 0 < t['radius'] <= 100 and isinstance(t['color'], str)
                    and (t['color'] in {'mint', 'amber', 'rose', 'violet'} or re.fullmatch(r'#[a-fA-F0-9]{6}', t['color']))
                    for t in play['targets']))


def validate_activity(activity):
    if len(json.dumps(activity, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode()) > ACTIVITY_BYTES:
        raise ValueError('Activity source exceeds its16KiB bound')
    if (not closed(activity, 'schema layoutVersion nodes') or activity['schema'] != 'holodeck.activity-source/v1'
            or not (activity['layoutVersion'] is None or isinstance(activity['layoutVersion'], str) and 1 <= len(activity['layoutVersion']) <= 128)
            or not isinstance(activity['nodes'], dict) or len(activity['nodes']) > 8):
        raise ValueError('Select a bounded activity source, not a Room checkpoint')
    common = set('id revision deleted title shape position links'.split())
    for ident, node in activity['nodes'].items():
        if (not isinstance(node, dict) or set(node) not in [common | {'play'}, common | {'result'}]
                or not node_id(ident) or node['id'] != ident or not integer(node['revision']) or type(node['deleted']) is not bool
                or not isinstance(node['title'], str) or not node['title'].strip() or len(node['title']) > 40
                or any(ord(c) < 32 for c in node['title']) or not isinstance(node['shape'], str) or node['shape'] not in {'pedestal', 'portal'}
                or not closed(node['position'], 'x z') or not all(coordinate(v) for v in node['position'].values())
                or not isinstance(node['links'], list) or len(node['links']) > 4
                or any(not closed(link, 'id revision') or not node_id(link['id']) or not integer(link['revision']) for link in node['links'])
                or len({link['id'] for link in node['links']}) != len(node['links'])):
            raise ValueError('Retain only bounded editable node definitions')
        if 'play' in node:
            if not valid_play(node['play']):
                raise ValueError('Select a bounded signal-garden recipe')
        elif not (closed(node['result'], 'pin verification') and node['result']['verification'] == 'creator-declared' and valid_pin(node['result']['pin'])):
            raise ValueError('Retain a declared Nexus pin, not an access grant')
    return activity


def activity_source(observation):
    nodes = observation['nodes']
    if not isinstance(nodes, dict) or len(nodes) > 8:
        raise ValueError('Select at most eight captured activity nodes')
    selected = {}
    for ident, node in nodes.items():
        if not isinstance(node, dict) or ('play' in node) == ('result' in node):
            raise ValueError('Select one captured node definition kind')
        try:
            value = {key: node[key] for key in ['id', 'revision', 'deleted', 'title', 'shape']}
            value['position'] = {key: node['position'][key] for key in ['x', 'z']}
            value['links'] = [{key: link[key] for key in ['id', 'revision']} for link in node['links']]
            if 'play' in node:
                play = node['play']
                value['play'] = {key: play[key] for key in ['schema', 'minContributors']}
                value['play']['targets'] = [{key: target[key] for key in ['x', 'z', 'radius', 'color']} for target in play['targets']]
                if 'requiredBridgeRaised' in play:
                    value['play']['requiredBridgeRaised'] = play['requiredBridgeRaised']
            else:
                pin = node.get('declaredResultPin')
                if not valid_pin(pin):
                    raise ValueError('Activity result node needs its captured declaredResultPin')
                selection = hashlib.sha256(json.dumps(pin, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
                if selection != node.get('result', {}).get('selection'):
                    raise ValueError('Activity result pin differs from the captured selection')
                value['result'] = {'pin': pin, 'verification': 'creator-declared'}
            selected[ident] = value
        except (KeyError, TypeError) as error:
            raise ValueError('Captured activity definition is incomplete') from error
    place = observation.get('place') or {}
    if not isinstance(place, dict):
        raise ValueError('Select the captured layout metadata')
    activity = {'schema': 'holodeck.activity-source/v1', 'layoutVersion': place.get('layoutVersion'), 'nodes': selected}
    # Independent bytes: later mutation of the observation cannot retarget source.
    return json.loads(json.dumps(validate_activity(activity), allow_nan=False))


def load(path, limit):
    if path.is_symlink() or not path.is_file() or path.stat().st_size > limit:
        raise ValueError('Select a bounded regular source')
    return json.loads(path.read_text())


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def select(entries, ident):
    matches = [entry for entry in entries if entry['id'] == ident]
    if len(matches) != 1:
        raise ValueError('Select one existing resource')
    return matches[0]


def audience(entries, source_id, renderer_id, previous):
    source, renderer = select(entries, source_id), select(entries, renderer_id)
    recipients = source.get('recipients', [])
    if (source['visibility'] != 'individual' or not 1 <= len(recipients) <= 32
            or not all(isinstance(ref, str) and 1 <= len(ref) <= 256 for ref in recipients)
            or len(set(recipients)) != len(recipients)):
        raise ValueError('Select the existing individual world audience')
    if renderer['visibility'] != 'individual' or not set(recipients) <= set(renderer.get('recipients', [])):
        raise ValueError('The selected world audience must already reach the shared renderer')
    if previous and (previous['visibility'] != 'individual' or set(previous.get('recipients', [])) != set(recipients)):
        raise ValueError('A draft update cannot silently change its selected audience')
    return recipients


def history_bytes(store, entry):
    objects = {version.get('object') for version in [entry, *entry.get('versions', [])]} if entry else set()
    unique = {}
    for obj in objects - {None}:
        if not re.fullmatch(r'[a-f0-9]{32}', obj):
            raise ValueError('Invalid retained Home object identity')
        root = store / 'objects' / obj
        if root.is_symlink() or not root.is_dir():
            raise ValueError('Retained publication history is unavailable')
        for path in root.rglob('*'):
            if path.is_symlink():
                raise ValueError('History must contain regular owned files')
            if path.is_file():
                stat = path.stat()
                unique[(stat.st_dev, stat.st_ino)] = stat.st_size
    return sum(unique.values())


def files_in(site):
    if site.is_symlink() or not site.is_dir():
        raise ValueError('Select the prepared gallery directory')
    files = list(site.iterdir())
    if {path.name for path in files} != {'index.html', 'gallery.json', 'review-live.json', 'snapshot.glb', 'creation.json'}:
        raise ValueError('Publish only the selected gallery, snapshot and creation source')
    if any(path.is_symlink() or not path.is_file() for path in files):
        raise ValueError('Publish regular files only')
    if sum(path.stat().st_size for path in files) > STAGE_LIMIT:
        raise ValueError('The selected review stage exceeds16MiB')
    manifest = load(site / 'review-live.json', 16384)
    if manifest.get('schema') != 'dm.review-live/v1' or manifest.get('gallery') != 'gallery.json' or manifest.get('sha256') != digest(site / 'gallery.json'):
        raise ValueError('The gallery does not match its fixed review manifest')
    creation = load(site / 'creation.json', 131072)
    if (set(creation) - OPTIONAL_CREATION_FIELDS != CREATION_FIELDS or creation.get('schema') != 'holodeck.creation-source/v1'
            or creation.get('snapshotSha256') != digest(site / 'snapshot.glb')
            or not isinstance(creation['entities'], dict) or not 1 <= len(creation['entities']) <= MAX_WORLD_ELEMENTS
            or not isinstance(creation['parts'], list) or not 1 <= len(creation['parts']) <= 256):
        raise ValueError('The creation source does not match its frozen snapshot')
    for entity in creation['entities'].values():
        if not isinstance(entity, dict) or set(entity) - {'id', 'revision', 'raised', 'x', 'z', 'color', 'deleted'}:
            raise ValueError('Only editable creation parameters belong in this artifact')
    for part in creation['parts']:
        if not isinstance(part, dict) or set(part) != {'part', 'entity', 'revision'}:
            raise ValueError('Select source-bound creation parts, not participant context')
    excluded = creation.get('excludedEnvironment', [])
    if (not isinstance(excluded, list) or len(excluded) > 16
            or any(not isinstance(part, dict) or set(part) != {'part', 'material', 'reason'}
                   or part['material'] != 'water'
                   or not all(isinstance(value, str) and len(value) <= 200 for value in part.values())
                   for part in excluded)):
        raise ValueError('Retain only the explicitly excluded ambient backdrop metadata')
    if 'activity' in creation:
        validate_activity(creation['activity'])
    return files


def creation_source(observation, scene, snapshot, scene_sha256):
    source = scene.get('holodeckSource', {})
    if (observation.get('schema') != 'holodeck.situation/v1' or scene.get('units') != 'mm'
            or source.get('run') != observation.get('run') or source.get('edition') != observation.get('edition')
            or source.get('semanticSequence') != observation.get('source', {}).get('through')
            or source.get('snapshotSha256') != digest(snapshot)
            or {part['id'] for part in scene.get('parts', [])} != {part['part'] for part in source.get('parts', [])}):
        raise ValueError('Select the same frozen creation, display source and snapshot')
    parameters = {ident: {key: value for key, value in entity.items()
                         if key in {'id', 'revision', 'raised', 'x', 'z', 'color', 'deleted'}}
                  for ident, entity in observation['entities'].items()}
    selected = {'schema': 'holodeck.creation-source/v1', 'run': source['run'], 'edition': source['edition'],
            'sourceObservation': observation['id'], 'semanticSequence': source['semanticSequence'],
            'sourceUnits': source['sourceUnits'], 'displayUnits': source['displayUnits'],
            'displayFromWorld': source['displayFromWorld'], 'parts': source['parts'], 'entities': parameters,
            'snapshotSha256': source['snapshotSha256'], 'scenerySha256': source['scenerySha256'],
            'authoredProjectionSha256': source['authoredProjectionSha256'],
            'sceneSha256': scene_sha256,
            'scope': 'Static creation geometry and editable world parameters; no participants, conversation or running-world replay.'}
    if 'nodes' in observation:
        selected['activity'] = activity_source(observation)
        selected['scope'] = 'Static creation geometry and editable activity definitions; no actor authority, participants, conversation or running-world replay.'
    if source.get('excludedEnvironment'):
        selected['excludedEnvironment'] = source['excludedEnvironment']
    return selected


def stage_bytes(root):
    unique = {}
    for path in root.rglob('*'):
        if path.is_symlink():
            raise ValueError('Use one regular task-owned stage')
        if path.is_file():
            stat = path.stat()
            unique[(stat.st_dev, stat.st_ino)] = stat.st_size
    return sum(unique.values())


def blender_gallery(scene_path, site, builder):
    """Use the existing Viewer builder on a static export from a validated pose."""
    scene = load(scene_path, 8 * 1024 * 1024)
    if not isinstance(scene, dict) or not isinstance(scene.get('parts'), list):
        raise ValueError('Select a validated static review scene')
    part_ids = [part.get('id') if isinstance(part, dict) else None for part in scene['parts']]
    if (not isinstance(scene.get('id'), str) or not 1 <= len(scene['id']) <= 180
            or not part_ids or any(not isinstance(ident, str) or not 1 <= len(ident) <= 180 for ident in part_ids)
            or len(set(part_ids)) != len(part_ids)):
        raise ValueError('A Blender review export needs exact, unique scene and part IDs')
    names = {'index.html', 'gallery.json', 'review-live.json'}
    binding_path = site.parent / 'blender-export.json'
    source = digest(scene_path)
    if site.is_symlink():
        raise ValueError('Select a regular task-owned gallery directory')
    if not site.exists():
        if binding_path.exists() or (site.parent / 'draft-publication.intent.json').exists():
            raise ValueError('Reconcile this stage before replacing its retained draft')
        subprocess.run(['python3', str(builder), '--scene', str(scene_path), '--out', str(site / 'index.html'),
                        '--live', '--defer-gallery', '--bootstrap-gallery'], check=True, capture_output=True, timeout=45)
        binding_path.write_text(json.dumps({'sourceSha256': source, 'files': {
            name: digest(site / name) for name in sorted(names)}}) + '\n')
    if site.is_symlink() or not site.is_dir():
        raise ValueError('Select a regular task-owned gallery directory')
    files = sorted(site.iterdir())
    if {path.name for path in files} != names or any(path.is_symlink() or not path.is_file() for path in files):
        raise ValueError('Only the fixed live gallery files belong in a Blender draft')
    actual = {'sourceSha256': source, 'files': {path.name: digest(path) for path in files}}
    if load(binding_path, 4096) != actual:
        raise ValueError('The prepared Blender gallery or its source changed')
    manifest = load(site / 'review-live.json', 16384)
    if manifest != {'schema': 'dm.review-live/v1', 'gallery': 'gallery.json', 'sha256': actual['files']['gallery.json']}:
        raise ValueError('The Blender gallery does not match its fixed manifest')
    return files, actual


def extract_blender(args):
    source = args.blender_scene
    if source.suffix.lower() != '.blend':
        return source
    if (source.is_symlink() or not source.is_file() or source.stat().st_size > 128 * 1024 * 1024
            or not args.collection or not args.scene_id or args.frame is None):
        raise ValueError('Select a bounded .blend with an explicit review collection, scene ID and frame')
    staged = args.site.parent / 'blender-scene.json'
    selection = args.site.parent / 'blender-selection.json'
    identity = {'blendSha256': digest(source), 'collection': args.collection,
                'scene': args.scene_id, 'frame': args.frame}
    if staged.exists():
        if load(selection, 4096) != {**identity, 'exportSha256': digest(staged)}:
            raise ValueError('The retained Blender export or its selection changed')
        return staged
    if selection.exists() or args.site.exists() or (args.site.parent / 'draft-publication.intent.json').exists():
        raise ValueError('Reconcile the retained stage before exporting a new pose')
    exporter = Path(__file__).with_name('export-blender-review.py')
    subprocess.run([str(args.blender), '--background', '--disable-autoexec', str(source),
                    '--python-exit-code', '3', '--python', str(exporter), '--', args.collection,
                    args.scene_id, str(args.frame), str(staged)], check=True, capture_output=True, timeout=90)
    selection.write_text(json.dumps({**identity, 'exportSha256': digest(staged)}) + '\n')
    return staged


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    parser.add_argument('--binding', type=Path, required=True)
    parser.add_argument('--audience-from', default='holodeck')
    parser.add_argument('--renderer', default='shared-3d-viewer')
    parser.add_argument('--id', default='holodeck-workshop-review')
    parser.add_argument('--observation', type=Path, help='Optional confirmed observation to prepare creation-only metadata')
    parser.add_argument('--scene', type=Path, help='Matching source document produced by export-review-scene.mjs')
    parser.add_argument('--decision', required=True)
    parser.add_argument('--blender-scene', type=Path, help='Validated .blend or its normalized static scene JSON')
    parser.add_argument('--blender', type=Path, default=Path.home() / '.local/bin/blender')
    parser.add_argument('--collection', help='Exact review collection in a .blend')
    parser.add_argument('--scene-id', help='Stable Viewer scene ID for this Blender pose')
    parser.add_argument('--frame', type=int, help='Exact Blender frame to freeze')
    parser.add_argument('--matter-config', type=Path, help='Current receiving configuration for the Matter shelf')
    parser.add_argument('--expected-resource', help='Existing Viewer artifact reference, 32 hex digits')
    parser.add_argument('--expected-version', help='Exact current draft predecessor, 64 hex digits')
    parser.add_argument('--prepare-only', action='store_true', help='Build and verify without invoking Home')
    parser.add_argument('--viewer-builder', type=Path, default=Path.home() /
                        '.agents/skills/3d-design-and-fabrication/scripts/review_viewer.py')
    args = parser.parse_args()
    os.umask(0o077)
    if not args.decision.strip() or len(args.decision.encode()) > 4096 or not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}', args.id):
        raise ValueError('Retain the explicit draft/audience decision')
    if args.blender_scene and (args.observation or args.scene or not args.matter_config or
            not re.fullmatch(r'[a-f0-9]{32}', args.expected_resource or '') or
            not re.fullmatch(r'[a-f0-9]{64}', args.expected_version or '')):
        raise ValueError('A Blender draft must pin an existing artifact and its exact predecessor')
    if args.blender_scene:
        receiving = load(args.matter_config, 128 * 1024)
        shelves = receiving.get('matterCollection', {}).get('projects', [])
        matching = [item for item in shelves if args.expected_resource in item.get('resources', [])]
        if receiving.get('schema') != 'holodeck.receiving/v1' or len(matching) != 1:
            raise ValueError('The expected Viewer artifact must already be selected on one Matter shelf')
    if not args.blender_scene and (args.prepare_only or args.expected_resource or args.expected_version
                                    or args.matter_config):
        raise ValueError('Select the validated Blender review export')
    with (args.site.parent / 'draft-publication.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if bool(args.observation) != bool(args.scene):
            raise ValueError('Select both frozen observation and matching review scene')
        if args.observation:
            value = load(args.observation, 256 * 1024)
            if value.get('ok') is False:
                raise ValueError('The source observation is unconfirmed')
            selected = creation_source(value.get('result', value.get('observation', value)),
                                       load(args.scene, 8 * 1024 * 1024), args.site / 'snapshot.glb', digest(args.scene))
            creation_path = args.site / 'creation.json'
            if creation_path.exists():
                if load(creation_path, 131072) != selected:
                    raise ValueError('Preserve the pending creation; use the next bounded stage after exact readback')
            else:
                creation_path.write_text(json.dumps(selected, separators=(',', ':'), ensure_ascii=False) + '\n')
        blender = None
        if args.blender_scene:
            files, blender = blender_gallery(extract_blender(args), args.site, args.viewer_builder)
        else:
            files = files_in(args.site)
        if not args.observation and (args.site / 'creation.json').exists() and 'activity' in load(args.site / 'creation.json', 131072):
            raise ValueError('Activity publication needs its confirmed observation and matching scene')
        if stage_bytes(args.site.parent) + 16384 > STAGE_LIMIT:
            raise ValueError('The complete task stage exceeds16MiB including receipt headroom')
        binding = load(args.binding, 131072)
        store = Path(binding['store'])
        state = load(store / 'state.json', 16 * 1024 * 1024)
        matches = [entry for entry in state['entries'] if entry['id'] == args.id]
        if len(matches) > 1:
            raise ValueError('Draft resource identity is ambiguous')
        previous = matches[0] if matches else None
        if args.id in {args.audience_from, args.renderer} or previous and (previous.get('kind') != 'artifact' or previous.get('application')):
            raise ValueError('Preserve the existing application and renderer resources')
        if blender:
            if not previous or previous.get('artifact_ref') != args.expected_resource:
                raise ValueError('The draft ID no longer selects the expected Viewer project')
            existing = store / 'objects' / previous['object']
            marker = load(existing / 'review-live.json', 16384)
            if (marker.get('schema') != 'dm.review-live/v1' or marker.get('gallery') != 'gallery.json'
                    or marker.get('sha256') != digest(existing / 'gallery.json')):
                raise ValueError('The selected project must already be a fixed live review')
            readers = audience(state['entries'], args.id, args.renderer, previous)
        else:
            readers = audience(state['entries'], args.audience_from, args.renderer, previous)
        retained, incoming = history_bytes(store, previous), sum(path.stat().st_size for path in files)
        intent_path = args.site.parent / 'draft-publication.intent.json'
        receipt_path = args.site.parent / 'draft-publication.receipt.json'
        if blender and args.prepare_only:
            if previous['version_ref'] != args.expected_version:
                raise ValueError('The existing Viewer draft differs from its selected predecessor')
            if retained + incoming > HISTORY_LIMIT:
                raise ValueError('Draft publication would exceed the200MiB project ceiling; history is preserved')
            print(json.dumps({'status': 'prepared', 'resource': previous['artifact_ref'],
                              'expectedVersion': args.expected_version, **blender, 'incomingBytes': incoming}))
            return
        if intent_path.exists():
            if not receipt_path.exists():
                raise ValueError('Publication outcome is uncertain; inspect Home state and sync without replaying')
            retained_receipt = load(receipt_path, 131072)
            retained_intent = load(intent_path, 131072)
            if not previous or retained_receipt.get('publicationVersion') != previous['version_ref'] or retained_receipt.get('resource') != previous['artifact_ref']:
                raise ValueError('The retained draft selection changed; inspect its current publication')
            selected_files = {path.name: digest(path) for path in files}
            if (retained_receipt.get('files') == selected_files and retained_intent.get('decision') == args.decision
                    and (not blender or retained_intent.get('sourceSha256') == blender['sourceSha256']
                         and retained_intent.get('expectedCurrent') == args.expected_version)):
                print(json.dumps(retained_receipt))
                return
        if blender and previous['version_ref'] != args.expected_version:
            raise ValueError('The existing Viewer draft differs from its selected predecessor')
        # Conservative: count all incoming bytes even when the Home writer can
        # hard-link unchanged files. This cannot understate retained history.
        if retained + incoming > HISTORY_LIMIT:
            raise ValueError('Draft publication would exceed the200MiB project ceiling; history is preserved')
        if intent_path.exists():
            # One previous receipt is enough here: Home retains canonical version
            # history. Never rotate an uncertain operation or accumulate stages.
            intent_path.replace(args.site.parent / 'draft-publication.previous-intent.json')
            receipt_path.replace(args.site.parent / 'draft-publication.previous-receipt.json')
        intent = {'schema': 'holodeck.draft-publication-intent/v1', 'id': args.id,
                  'expectedCurrent': previous['version_ref'] if previous else None,
                  'recipients': readers, 'decision': args.decision,
                  'files': {path.name: digest(path) for path in files},
                  'historyLimitBytes': HISTORY_LIMIT, 'retainedBytes': retained, 'incomingBytes': incoming,
                  'meaning': 'Review draft only; no published selection or native model input'}
        if blender:
            intent['sourceSha256'] = blender['sourceSha256']
        intent_path.write_text(json.dumps(intent, indent=2) + '\n')
        title = previous['title'] if blender else 'Holodeck · creación compartida'
        summary = previous['summary'] if blender else 'Borrador de la isla, el puente y las luces para recorrer y revisar.'
        command = ['daimon-home', '--binding', str(args.binding), 'publish', str(args.site), '--id', args.id,
                   '--title', title, '--summary', summary,
                   '--visibility', 'individual', '--decision', args.decision, '--reuse-identical']
        if previous:
            command += ['--expected-current', previous['version_ref']]
        for reader in readers:
            command += ['--recipient', reader]
        result = subprocess.run(command, capture_output=True, timeout=60, check=True)
        outcome = json.loads(result.stdout)
        current = select(load(store / 'state.json', 16 * 1024 * 1024)['entries'], args.id)
        root = store / 'objects' / current['object']
        if set(current.get('recipients', [])) != set(readers) or any(digest(root / name) != value for name, value in intent['files'].items()):
            raise ValueError('Publication readback differs; preserve the retained intent')
        receipt = {'schema': 'holodeck.draft-publication-receipt/v1', 'outcome': outcome,
                   'resource': current['artifact_ref'], 'publicationVersion': current['version_ref'],
                   'files': intent['files'], 'historyBytes': history_bytes(store, current),
                   'historyLimitBytes': HISTORY_LIMIT, 'servedReadback': 'not-yet-verified',
                   'publishedSelection': None}
        if blender:
            receipt['sourceSha256'] = blender['sourceSha256']
        receipt_path.write_text(json.dumps(receipt, indent=2) + '\n')
        print(json.dumps(receipt))


if __name__ == '__main__':
    main()
