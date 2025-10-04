export interface UploadedFile {
  url: string;
  public_id: string;
}

export interface Refund {
  rejectReason: string | undefined;
  description: string;
  orderId: string;
  _id: string;
  userEmail: string;
  evidences: UploadedFile[];
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
}
