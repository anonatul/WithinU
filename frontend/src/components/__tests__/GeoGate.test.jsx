import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import GeoGate from "../GeoGate";
import { GEO_STATES } from "../../hooks/useGeoGate";

describe("GeoGate component", () => {
  const defaultProps = {
    geoState: GEO_STATES.IDLE,
    verifyGeo: vi.fn(),
    submitUsername: vi.fn(),
  };

  it("renders heading and branding", () => {
    render(<GeoGate {...defaultProps} />);
    expect(screen.getByText("WithinU")).toBeInTheDocument();
    expect(screen.getByText("W")).toBeInTheDocument();
  });

  it("renders feature pills", () => {
    render(<GeoGate {...defaultProps} />);
    expect(screen.getByText("Anonymous")).toBeInTheDocument();
    expect(screen.getByText("Campus only")).toBeInTheDocument();
    expect(screen.getByText("Real-time")).toBeInTheDocument();
  });

  it("shows idle prompt when IDLE", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.IDLE} />);
    expect(screen.getByText("drop your location to get in")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "verify location" })).toBeEnabled();
  });

  it("shows checking state when VERIFYING", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.VERIFYING} />);
    expect(screen.getByRole("button", { name: "checking…" })).toBeDisabled();
  });

  it("shows success state when VERIFIED", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.VERIFIED} />);
    expect(screen.getByText(/you're in/)).toBeInTheDocument();
  });

  it("shows username picker when CHOOSING_USERNAME", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.CHOOSING_USERNAME} />);
    expect(screen.getByText("pick a username")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. chill_panda")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "claim username" })).toBeInTheDocument();
  });

  it("shows denied state when DENIED", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.DENIED} />);
    expect(screen.getByText("not on campus")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "try again" })).toBeEnabled();
  });

  it("shows rate-limited state when RATE_LIMITED", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.RATE_LIMITED} />);
    expect(screen.getByText(/too many attempts/)).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("shows location error state when LOCATION_ERROR", () => {
    render(<GeoGate {...defaultProps} geoState={GEO_STATES.LOCATION_ERROR} />);
    expect(screen.getByText("can't access your location")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "try again" })).toBeEnabled();
  });

  it("calls verifyGeo when button is clicked", () => {
    const verifyGeo = vi.fn();
    render(<GeoGate geoState={GEO_STATES.IDLE} verifyGeo={verifyGeo} />);
    fireEvent.click(screen.getByRole("button", { name: "verify location" }));
    expect(verifyGeo).toHaveBeenCalledOnce();
  });

  it("shows footer disclaimer", () => {
    render(<GeoGate {...defaultProps} />);
    expect(screen.getByText(/never stored/)).toBeInTheDocument();
  });
});
