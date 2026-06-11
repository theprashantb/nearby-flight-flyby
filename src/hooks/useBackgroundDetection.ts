import { useCallback } from 'react';

import {
  disableBackgroundDetection,
  enableBackgroundDetection,
} from '@/src/services/backgroundDetection';

export function useBackgroundDetection() {
  const enable = useCallback(async () => {
    await enableBackgroundDetection();
  }, []);

  const disable = useCallback(async () => {
    await disableBackgroundDetection();
  }, []);

  return {
    enableBackgroundDetection: enable,
    disableBackgroundDetection: disable,
  };
}
