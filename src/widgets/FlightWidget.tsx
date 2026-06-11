'use widget';

import { FlexWidget, TextWidget } from 'react-native-android-widget';

export interface FlightWidgetProps {
  callsign: string;
  originCountry: string;
  altitude: string;
  distance: string;
  velocity: string;
  lookHint: string;
  verticalStatus: string;
  airline: string;
  routeText: string;
  aircraftModel: string;
  hasRoute: boolean;
  updatedLabel: string;
  hasFlight: boolean;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <FlexWidget
      style={{
        flexDirection: 'column',
        alignItems: 'flex-start',
        width: 'match_parent',
      }}
    >
      <TextWidget
        text={label.toUpperCase()}
        style={{ fontSize: 10, color: '#64748B' }}
      />
      <TextWidget
        text={value}
        style={{ fontSize: 15, color: '#E2E8F0', fontWeight: 'bold' }}
      />
    </FlexWidget>
  );
}

export function FlightWidget({
  callsign,
  originCountry,
  altitude,
  distance,
  velocity,
  lookHint,
  verticalStatus,
  airline,
  routeText,
  aircraftModel,
  hasRoute,
  updatedLabel,
  hasFlight,
}: FlightWidgetProps) {
  if (!hasFlight) {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: '#0B1220',
          borderRadius: 20,
          padding: 18,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <TextWidget
          text="No aircraft overhead"
          style={{ fontSize: 16, color: '#F8FAFC', fontWeight: 'bold' }}
        />
        <TextWidget
          text="Tap to open Flight PassBy"
          style={{ fontSize: 12, color: '#64748B' }}
        />
      </FlexWidget>
    );
  }

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#0B1220',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
      }}
    >
      <FlexWidget
        style={{
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: 'match_parent',
          width: 138,
          marginRight: 12,
        }}
      >
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget
            text="OVERHEAD"
            style={{ fontSize: 10, color: '#38BDF8' }}
          />
          <TextWidget
            text={callsign}
            style={{ fontSize: 22, color: '#F8FAFC', fontWeight: 'bold' }}
          />
          <TextWidget
            text={airline || originCountry}
            style={{ fontSize: 11, color: '#94A3B8' }}
            maxLines={1}
          />
          {hasRoute ? (
            <TextWidget
              text={routeText}
              style={{
                fontSize: 15,
                color: '#7DD3FC',
                fontWeight: 'bold',
                marginTop: 4,
              }}
            />
          ) : (
            <TextWidget
              text="Route unavailable"
              style={{ fontSize: 11, color: '#475569', marginTop: 4 }}
            />
          )}
          {aircraftModel ? (
            <TextWidget
              text={aircraftModel}
              style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}
              maxLines={1}
            />
          ) : (
            <FlexWidget style={{ width: 0, height: 0 }} />
          )}
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget
            text={lookHint}
            style={{ fontSize: 11, color: '#38BDF8', fontWeight: 'bold' }}
            maxLines={1}
          />
          <TextWidget
            text={updatedLabel}
            style={{ fontSize: 10, color: '#475569' }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget
        style={{
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: 'match_parent',
          flex: 1,
        }}
      >
        <FlexWidget
          style={{ flexDirection: 'row', width: 'match_parent', marginBottom: 8 }}
        >
          <Stat label="Altitude" value={altitude} />
          <Stat label="Distance" value={distance} />
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'row', width: 'match_parent' }}>
          <Stat label="Speed" value={velocity} />
          <Stat label="Status" value={verticalStatus} />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

export const EMPTY_FLIGHT_WIDGET_PROPS: FlightWidgetProps = {
  callsign: '—',
  originCountry: '',
  altitude: '—',
  distance: '—',
  velocity: '—',
  lookHint: '',
  verticalStatus: '',
  airline: '',
  routeText: '',
  aircraftModel: '',
  hasRoute: false,
  updatedLabel: '',
  hasFlight: false,
};
