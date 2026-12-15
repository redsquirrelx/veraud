# Functional requirements

This document lists the office capabilities. Architecture rules live in
`ARCHITECTURE.md` and `docs/architecture/`.

## REQ-01: Accept parcels

An incoming parcel is registered after passing the domain rules.

- A rejected parcel is never stored.
- The tracking identifier is not empty.

## REQ-02: Quote a price

The quote combines billable weight, the tariff and the time band.

- Peak hours are 17:00 to 20:00.
- The current time comes from the configured clock.

## REQ-03: Send pickup notices

A pickup-ready notice is sent after a parcel is accepted.

- A delivery failure does not roll back intake.
- The carrier hook is an external integration.

## REQ-04: Print labels

A label is sent to the configured printer.

- Each label carries a non-empty tracking identifier.
- The office does not depend on a particular printer vendor.

## REQ-05: Write the daily report

At closing, the dispatch sheet lists every parcel and its status.

- The sheet uses a stable, configured destination.
- Generating the sheet does not require a real filesystem in tests.

## REQ-06: Schedule periodic alerts

Alerts fire while the console is open.

- The interval is configurable.
- Tests can advance or replace the schedule without waiting.

## REQ-07: Estimate route distance

The planner reuses distances between stops.

- A stop has distance zero to itself.
- Cached values belong to the current operation.

## REQ-08: Refresh reference manifests

The console refreshes the carrier manifest periodically.

- The remote document is parsed and validated.
- The transport is replaceable in tests.

## REQ-09: Release a parcel

Dispatch marks a parcel as released with the timestamp from the clock.

- An unknown identifier is an error.
- The stored parcel keeps its status.

## REQ-101: Keep domain free of adapters

Domain code publishes facts through ports supplied by the composition root.

- A domain function does not import or construct an adapter.
- An audit sink is provided by the caller.

## REQ-102: One responsibility per use case

Parcel registration is independent from commercial promotions.

- A volume change does not alter registration behavior.
- Promotions are decided by the commercial component.

## REQ-103: Stable reader contract

Every tracking reader returns the same value type.

- The value exposes identifier, carrier and status.
- No provider payload is returned to the application.

## REQ-104: Configure rate strategies

The composition root selects a rate policy.

- Adding a tariff does not edit the consumer.
- The consumer receives the policy.

## REQ-105: Control the office-hours window

The capacity window receives the current time.

- Opening and closing boundaries are testable without changing the machine clock.
- The hour comes from the clock port.
