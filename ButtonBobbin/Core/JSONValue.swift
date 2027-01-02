import Foundation

/// A small read-only JSON tree, so gameplay numbers are read from tuning.json by the same paths the browser build uses.
enum JSONValue: Codable, Equatable, Sendable {
    case null, bool(Bool), number(Double), string(String), array([JSONValue]), object([String: JSONValue])

    init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if c.decodeNil() { self = .null }
        else if let v = try? c.decode(Bool.self) { self = .bool(v) }
        else if let v = try? c.decode(Double.self) { self = .number(v) }
        else if let v = try? c.decode(String.self) { self = .string(v) }
        else if let v = try? c.decode([JSONValue].self) { self = .array(v) }
        else { self = .object(try c.decode([String: JSONValue].self)) }
    }

    func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .null: try c.encodeNil()
        case .bool(let v): try c.encode(v)
        case .number(let v): try c.encode(v)
        case .string(let v): try c.encode(v)
        case .array(let v): try c.encode(v)
        case .object(let v): try c.encode(v)
        }
    }

    /// Dotted path: tuning["jump.coyoteS.controller"].
    subscript(path: String) -> JSONValue {
        var v = self
        for key in path.split(separator: ".") {
            guard case .object(let o) = v, let next = o[String(key)] else { return .null }
            v = next
        }
        return v
    }

    var num: Double? { if case .number(let n) = self { return n } else { return nil } }
    var str: String? { if case .string(let s) = self { return s } else { return nil } }
    var flag: Bool { if case .bool(let b) = self { return b } else { return false } }
    var list: [JSONValue] { if case .array(let a) = self { return a } else { return [] } }

    /// A number that must exist: a missing key is a broken build, found by the tests.
    func d(_ path: String) -> Double {
        guard let n = self[path].num else { preconditionFailure("tuning key missing: \(path)") }
        return n
    }

    static func load(_ url: URL) throws -> JSONValue {
        try JSONDecoder().decode(JSONValue.self, from: Data(contentsOf: url))
    }
}
