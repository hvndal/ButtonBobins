import Foundation

/// Looks a runtime-built key up in the string catalog.
func L(_ key: String) -> String { String(localized: String.LocalizationValue(key)) }
