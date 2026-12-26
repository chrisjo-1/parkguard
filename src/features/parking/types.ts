export type Coordinate = { lat: number; lng: number };
export type Camera = {
  id: string;
  name: string;
  address: string;
  position: Coordinate;
  bearing: number;
  angle: number;
  range: number;
  sampleHours: string;
  kind: "회전형" | "고정형";
};
export type LocatedCamera = Camera & { distance: number };
export type MyLocation = { position: Coordinate; accuracy: number };
export type ViewMode = "lots" | "nearby" | "saved";
