import WidgetKit
import SwiftUI

struct NearestFlightEntry: TimelineEntry {
    let date: Date
    let hasFlight: Bool
    let callsign: String
    let originCountry: String
    let altitude: String
    let distance: String
    let velocity: String
    let lookHint: String
    let verticalStatus: String
    let airline: String
    let routeText: String
    let aircraftModel: String
    let hasRoute: Bool
}

struct NearestFlightProvider: TimelineProvider {
    private let appGroup = "group.com.flightpassby.app"

    func placeholder(in context: Context) -> NearestFlightEntry {
        NearestFlightEntry(
            date: Date(),
            hasFlight: true,
            callsign: "SKY123",
            originCountry: "United Kingdom",
            altitude: "10,000 ft",
            distance: "2.3 km",
            velocity: "450 mph",
            lookHint: "Look NE, high overhead",
            verticalStatus: "↑ Climbing",
            airline: "British Airways",
            routeText: "LHR → BCN",
            aircraftModel: "Airbus A320",
            hasRoute: true
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (NearestFlightEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<NearestFlightEntry>) -> Void) {
        let entry = loadEntry()
        let timeline = Timeline(
            entries: [entry],
            policy: .after(Date().addingTimeInterval(60))
        )
        completion(timeline)
    }

    private func loadEntry() -> NearestFlightEntry {
        let defaults = UserDefaults(suiteName: appGroup)
        let raw = defaults?.string(forKey: "nearestFlight")

        if let raw,
           let data = raw.data(using: .utf8),
           let json = try? JSONSerialization.jsonObject(with: data) as? [String: String] {
            let routeText = json["routeText"] ?? ""
            return NearestFlightEntry(
                date: Date(),
                hasFlight: true,
                callsign: json["callsign"] ?? "—",
                originCountry: json["originCountry"] ?? "",
                altitude: json["altitude"] ?? "—",
                distance: json["distance"] ?? "—",
                velocity: json["velocity"] ?? "—",
                lookHint: json["lookHint"] ?? "",
                verticalStatus: json["verticalStatus"] ?? "",
                airline: json["airline"] ?? "",
                routeText: routeText,
                aircraftModel: json["aircraftModel"] ?? "",
                hasRoute: !routeText.isEmpty
            )
        }

        return NearestFlightEntry(
            date: Date(),
            hasFlight: false,
            callsign: "—",
            originCountry: "",
            altitude: "—",
            distance: "—",
            velocity: "—",
            lookHint: "",
            verticalStatus: "",
            airline: "",
            routeText: "",
            aircraftModel: "",
            hasRoute: false
        )
    }
}

struct StatView: View {
    let label: String
    let value: String

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label.uppercased())
                .font(.system(size: 9, weight: .semibold))
                .foregroundStyle(.secondary)
            Text(value)
                .font(.system(size: 15, weight: .bold))
                .foregroundStyle(.primary)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct NearestFlightWidgetView: View {
    var entry: NearestFlightEntry

    var body: some View {
        if entry.hasFlight {
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("OVERHEAD")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(Color("accent"))
                        .tracking(1.2)
                    Text(entry.callsign)
                        .font(.system(size: 22, weight: .bold))
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.6)
                    Text(entry.airline.isEmpty ? entry.originCountry : entry.airline)
                        .font(.system(size: 11))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                    if entry.hasRoute {
                        Text(entry.routeText)
                            .font(.system(size: 15, weight: .bold))
                            .foregroundStyle(Color("accent"))
                            .lineLimit(1)
                            .minimumScaleFactor(0.7)
                    } else {
                        Text("Route unavailable")
                            .font(.system(size: 10))
                            .foregroundStyle(.tertiary)
                    }
                    if !entry.aircraftModel.isEmpty {
                        Text(entry.aircraftModel)
                            .font(.system(size: 10))
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                    }
                    Spacer(minLength: 2)
                    Text(entry.lookHint)
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(Color("accent"))
                        .lineLimit(2)
                }
                .frame(width: 140, alignment: .leading)

                VStack(spacing: 10) {
                    HStack(spacing: 8) {
                        StatView(label: "Altitude", value: entry.altitude)
                        StatView(label: "Distance", value: entry.distance)
                    }
                    HStack(spacing: 8) {
                        StatView(label: "Speed", value: entry.velocity)
                        StatView(label: "Status", value: entry.verticalStatus)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .padding()
        } else {
            VStack(spacing: 6) {
                Image(systemName: "airplane.circle")
                    .font(.system(size: 28))
                    .foregroundStyle(.secondary)
                Text("No aircraft overhead")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(.primary)
                Text("Open Flight PassBy to scan the sky")
                    .font(.system(size: 11))
                    .foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .padding()
        }
    }
}

struct NearestFlightWidget: Widget {
    let kind: String = "FlightWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NearestFlightProvider()) { entry in
            NearestFlightWidgetView(entry: entry)
                .containerBackground(for: .widget) {
                    LinearGradient(
                        colors: [Color("skyTop"), Color("skyBottom")],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                }
        }
        .configurationDisplayName("Nearest Flight")
        .description("Shows the nearest aircraft flying overhead.")
        .supportedFamilies([.systemMedium])
    }
}
