import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import {
  EMPTY_FLIGHT_WIDGET_PROPS,
  FlightWidget,
} from '@/src/widgets/FlightWidget';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.widgetInfo.widgetName === 'Flight') {
    await props.renderWidget(<FlightWidget {...EMPTY_FLIGHT_WIDGET_PROPS} />);
  }
}
