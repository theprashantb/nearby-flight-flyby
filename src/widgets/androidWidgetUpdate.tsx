import { requestWidgetUpdate } from 'react-native-android-widget';

import type { NearestFlightSnapshot } from '@/src/types/flight';
import {
  EMPTY_FLIGHT_WIDGET_PROPS,
  FlightWidget,
  type FlightWidgetProps,
} from '@/src/widgets/FlightWidget';

export function snapshotToWidgetProps(
  snapshot: NearestFlightSnapshot | null,
): FlightWidgetProps {
  if (!snapshot) {
    return EMPTY_FLIGHT_WIDGET_PROPS;
  }

  return {
    callsign: snapshot.callsign,
    originCountry: snapshot.originCountry,
    altitude: snapshot.altitude,
    distance: snapshot.distance,
    velocity: snapshot.velocity,
    lookHint: snapshot.lookHint,
    verticalStatus: snapshot.verticalStatus,
    airline: snapshot.airline,
    routeText: snapshot.routeText,
    aircraftModel: snapshot.aircraftModel,
    hasRoute: snapshot.hasRoute,
    updatedLabel: snapshot.updatedLabel,
    hasFlight: true,
  };
}

export async function refreshAndroidFlightWidget(
  snapshot: NearestFlightSnapshot | null,
): Promise<void> {
  const props = snapshotToWidgetProps(snapshot);

  await requestWidgetUpdate({
    widgetName: 'Flight',
    renderWidget: () => <FlightWidget {...props} />,
    widgetNotFound: () => null,
  });
}
