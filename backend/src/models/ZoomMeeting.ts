import mongoose, { Document, Schema } from 'mongoose';

export interface IZoomMeeting extends Document {
  meetingNumber: string;
  password?: string;
  link: string;
  addedAt: Date;
}

const zoomMeetingSchema = new Schema<IZoomMeeting>(
  {
    meetingNumber: { type: String, required: true },
    password: { type: String },
    link: { type: String, required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IZoomMeeting>('ZoomMeeting', zoomMeetingSchema);
