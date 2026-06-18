export type HouseStatus = "TO-LET" | "FILLED";

export type House = {
  id: number;
  title: string;
  location: string;
  rent: number;
  status: HouseStatus;
  imageUrl: string;
  tenantId?: number;
};

export const houses: House[] = [
  {
    id: 1,
    title: "Flat 302 – Block A",
    location: "Green Valley Apartments",
    rent: 15000,
    status: "FILLED",
    imageUrl:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994",
    tenantId: 101,
  },
  {
    id: 2,
    title: "Flat 101 – Block C",
    location: "Sunrise Residency",
    rent: 12000,
    status: "TO-LET",
    imageUrl:
      "https://images.unsplash.com/photo-1572120360610-d971b9d7767c",
  },
];
