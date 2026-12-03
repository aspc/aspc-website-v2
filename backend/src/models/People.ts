import mongoose, { Document, Schema } from 'mongoose';
import { MULTI_ADMIN_ROLE_IDS } from '../constants/adminRoles';

// Schema for SAML Authenticated Users
interface ISAMLUser extends Document {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role?: string;
    isAdmin: boolean;
    isSuperAdmin: boolean;
}

const SAMLUserSchema = new Schema<ISAMLUser>(
    {
        id: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        firstName: {
            type: String,
            required: true,
            trim: true,
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
        },
        // Uniqueness is enforced by the partial index below. SDG is allowed
        // on multiple users while all other assigned roles remain unique.
        role: {
            type: String,
            trim: true,
        },
        isAdmin: {
            type: Boolean,
            default: false,
        },
        isSuperAdmin: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

SAMLUserSchema.index(
    { role: 1 },
    {
        unique: true,
        name: 'unique_non_sdg_role',
        partialFilterExpression: {
            role: { $exists: true, $nin: ['', ...MULTI_ADMIN_ROLE_IDS] },
        },
    }
);

const SAMLUser = mongoose.model<ISAMLUser>('SAMLUser', SAMLUserSchema);

// ASPC Staff Schema
interface IStaff extends Document {
    id: string;
    name: string;
    position: string;
    email: string; // NEW FIELD
    bio: string;
    group: string;
    profilePic: mongoose.Types.ObjectId;
}

const StaffSchema = new Schema<IStaff>(
    {
        id: {
            type: String,
            required: true,
            unique: true,
        },
        name: {
            type: String,
            required: true,
        },
        position: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        bio: {
            type: String,
            default: '',
        },
        group: {
            type: String,
            required: true,
        },
        profilePic: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Staff = mongoose.model<IStaff>('Staff', StaffSchema);

// Instructors Schema
interface IInstructors extends Document {
    id: number;
    name: string;
    cxids?: number[];
    inclusivity_rating?: number;
    competency_rating?: number;
    challenge_rating?: number;
    school?: string;
    courses?: Array<{
        courseId: number;
        courseCode: string;
        courseName: string;
    }>;
    numReviews: number;
    /** Rate My Professors professor id. null means checked and not found. */
    rmpId?: number | null;
    /** When we last tried to resolve rmpId (by sync script or admin). */
    rmpCheckedAt?: Date | null;
}

const InstructorsSchema = new Schema<IInstructors>({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
    },
    cxids: [
        {
            type: Number,
        },
    ],
    inclusivity_rating: {
        type: Number,
    },
    competency_rating: {
        type: Number,
    },
    challenge_rating: {
        type: Number,
    },
    school: {
        type: String,
    },
    courses: [
        {
            courseId: Number,
            courseCode: String,
            courseName: String,
        },
    ],
    numReviews: {
        type: Number,
        default: 0,
        index: true,
    },
    rmpId: {
        type: Number,
        default: null,
    },
    rmpCheckedAt: {
        type: Date,
        default: null,
    },
});

const Instructors = mongoose.model<IInstructors>(
    'Instructors',
    InstructorsSchema
);

export { SAMLUser, Staff, Instructors };
