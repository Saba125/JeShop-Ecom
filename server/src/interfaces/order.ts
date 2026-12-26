export interface IOrder {
  uid: number;
  customerUid?: number;
  customerPhone:string;
  customerEmail: string;
  status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"
}
