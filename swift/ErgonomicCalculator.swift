import Foundation

/// Anthropometric desk, chair, monitor, and kitchen prep counter height calculator.
///
/// Formulas derived from ANSI/HFES 100-2007, BIFMA G1-2013, OSHA Computer Workstations eTool,
/// and Li et al., *Sensors* (2024), PMID 39517953.
///
/// Live interactive version: https://upwiseposture.com/tools/ergonomic-height-calculator.html
public struct ErgonomicSpecs: Codable, Sendable, Equatable {
    public let heightCm: Double
    public let shoeCm: Double

    // Sitting workstation (cm)
    public let chairSeatHeightCm: Double
    public let sittingDeskHeightCm: Double
    public let armrestAboveSeatCm: Double
    public let sittingMonitorTopEdgeCm: Double
    public let footrestRecommended: Bool

    // Standing workstation (cm)
    public let standingElbowHeightCm: Double
    public let standingDeskHeightCm: Double
    public let standingMonitorTopEdgeCm: Double

    // Kitchen prep counter (cm, Li et al. 2024: 200-250 mm below standing elbow)
    public let kitchenCounterMinCm: Double
    public let kitchenCounterMaxCm: Double
    public let kitchenCounterIdealCm: Double

    public static func toInches(_ cm: Double) -> Double {
        (cm / 2.54 * 10).rounded() / 10
    }
}

public enum ErgonomicCalculatorError: Error, LocalizedError {
    case invalidHeight(Double)
    case invalidShoeHeight(Double)

    public var errorDescription: String? {
        switch self {
        case .invalidHeight(let h):
            return "heightCm (\(h)) must be between 100 and 240 cm."
        case .invalidShoeHeight(let s):
            return "shoeCm (\(s)) must be between 0 and 10 cm."
        }
    }
}

public enum ErgonomicCalculator {
    private static func round1(_ value: Double) -> Double {
        (value * 10).rounded() / 10
    }

    /// Computes sitting, standing, and kitchen prep ergonomic dimensions from stature.
    /// - Parameters:
    ///   - heightCm: Barefoot body height in centimeters (100...240).
    ///   - shoeCm: Typical footwear sole thickness in centimeters (0...10, default 2.0).
    public static func calculate(heightCm: Double, shoeCm: Double = 2.0) throws -> ErgonomicSpecs {
        guard heightCm.isFinite, (100.0...240.0).contains(heightCm) else {
            throw ErgonomicCalculatorError.invalidHeight(heightCm)
        }
        guard shoeCm.isFinite, (0.0...10.0).contains(shoeCm) else {
            throw ErgonomicCalculatorError.invalidShoeHeight(shoeCm)
        }

        let seat = heightCm * 0.255 + shoeCm
        let sitDesk = heightCm * 0.398 + shoeCm
        let armrest = heightCm * 0.138
        let sitEye = heightCm * 0.728 + shoeCm

        let standElbow = heightCm * 0.630 + shoeCm
        let standDesk = standElbow - 2.0
        let standEye = heightCm * 0.936 + shoeCm

        let counterMin = standElbow - 25.0
        let counterMax = standElbow - 20.0
        let counterIdeal = (counterMin + counterMax) / 2.0

        return ErgonomicSpecs(
            heightCm: round1(heightCm),
            shoeCm: round1(shoeCm),
            chairSeatHeightCm: round1(seat),
            sittingDeskHeightCm: round1(sitDesk),
            armrestAboveSeatCm: round1(armrest),
            sittingMonitorTopEdgeCm: round1(sitEye),
            footrestRecommended: (74.0 - sitDesk) > 3.0,
            standingElbowHeightCm: round1(standElbow),
            standingDeskHeightCm: round1(standDesk),
            standingMonitorTopEdgeCm: round1(standEye),
            kitchenCounterMinCm: round1(counterMin),
            kitchenCounterMaxCm: round1(counterMax),
            kitchenCounterIdealCm: round1(counterIdeal)
        )
    }
}
