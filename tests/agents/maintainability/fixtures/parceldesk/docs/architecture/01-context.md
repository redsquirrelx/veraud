# System context

ParcelDesk runs on the counter machine of a courier office. The clerk registers
parcels, quotes a price, prints a label and hands the parcel to dispatch. The
carrier and the manifest server are external systems; the printer and the clock
are host resources.

There is no multi-tenant server and no database cluster: a single office process
uses a local file store and an in-memory store for demonstrations.
