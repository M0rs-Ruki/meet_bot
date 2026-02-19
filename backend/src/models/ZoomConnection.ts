import mongoose, { Document, Schema } from 'mongoose';

export interface IZoomConnection extends Document {
  connectionId: string; // 'default' for single app connection
  access_token: string;
  refresh_token: string;
  expires_at: number;
  updatedAt: Date;
}

const zoomConnectionSchema = new Schema<IZoomConnection>(
  {
    connectionId: { type: String, required: true, unique: true, default: 'default' },
    access_token: { type: String, required: true },
    refresh_token: { type: String, required: true },
    expires_at: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IZoomConnection>('ZoomConnection', zoomConnectionSchema);
