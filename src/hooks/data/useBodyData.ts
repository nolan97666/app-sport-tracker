import { useLiveQuery } from 'dexie-react-hooks';
import {
  getMeasurement,
  listAllPhotos,
  listMeasurements,
  listPhotosForEntry,
} from '../../services/measurementService';

/** Measurement entries, most recent first. */
export function useMeasurements() {
  return useLiveQuery(listMeasurements, []);
}

export function useMeasurement(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getMeasurement(id)) ?? null) : null), [id]);
}

export function useEntryPhotos(entryId: string | undefined) {
  return useLiveQuery(async () => (entryId ? listPhotosForEntry(entryId) : []), [entryId]);
}

export function useAllPhotos() {
  return useLiveQuery(listAllPhotos, []);
}
