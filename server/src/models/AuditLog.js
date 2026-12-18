import mongoose from 'mongoose';

// Every admin mutation and payment state change. Answers "who deactivated this
// member six months ago?".
const auditLogSchema = new mongoose.Schema(
 {
 actor: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' },
 actorLabel: String, // denormalised for readability even if the actor is deleted
 action: { type: String, required: true }, // e.g. member.deactivate, order.paid
 targetType: String,
 targetId: String,
 meta: mongoose.Schema.Types.Mixed,
 },
 { timestamps: { createdAt: true, updatedAt: false } }
);

export async function audit({ actor, actorLabel, action, targetType, targetId, meta }) {
 try {
 await mongoose.model('AuditLog').create({ actor, actorLabel, action, targetType, targetId, meta });
 } catch {
 // Never let audit logging break the primary operation.
 }
}

export default mongoose.model('AuditLog', auditLogSchema);
