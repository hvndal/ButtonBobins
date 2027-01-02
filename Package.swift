// swift-tools-version: 6.0
// The Foundation-only simulation on its own, so it can be built and tested without Xcode (also on Linux).
// The app target compiles the same files directly (project.yml).
import PackageDescription

let package = Package(
    name: "BBCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    targets: [
        .target(name: "BBCore", path: "ButtonBobbin/Core", swiftSettings: [.swiftLanguageMode(.v6)]),
        .testTarget(name: "BBCoreTests", dependencies: ["BBCore"], path: "Tests/BBCoreTests"),
    ]
)
