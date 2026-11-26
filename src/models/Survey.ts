import mongoose, { Document, Schema } from "mongoose";

export interface ISurvey extends Document {
  // Event preferences
  cities: string[];
  travel: string;
  days: string[];
  times: string[];
  length: string;
  formats: string[];
  topics: string[];
  idea: string;
  ceImportance: string;
  // Contact details
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  zip: string;
  practice: string;
  role: string;
  consent: string;
  // Attribution
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  fbclid: string;
  page: string;
  submittedAt: Date;
}

const surveySchema: Schema = new Schema(
  {
    cities: { type: [String], default: [] },
    travel: { type: String, default: "" },
    days: { type: [String], default: [] },
    times: { type: [String], default: [] },
    length: { type: String, default: "" },
    formats: { type: [String], default: [] },
    topics: { type: [String], default: [] },
    idea: { type: String, default: "" },
    ceImportance: { type: String, default: "" },

    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    zip: { type: String, default: "" },
    practice: { type: String, default: "" },
    role: { type: String, default: "" },
    consent: { type: String, default: "" },

    utmSource: { type: String, default: "" },
    utmMedium: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },
    utmContent: { type: String, default: "" },
    utmTerm: { type: String, default: "" },
    fbclid: { type: String, default: "" },
    page: { type: String, default: "" },

    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "survey" }
);

export default mongoose.models.Survey ||
  mongoose.model<ISurvey>("Survey", surveySchema);
