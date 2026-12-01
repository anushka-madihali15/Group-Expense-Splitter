const nodemailer = require('nodemailer');
exports.sendInvitation = async ({
  to,
  inviter,
  groupName,
  accepted
}) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return {
    sent: false,
    reason: 'SMTP is not configured'
  };
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  await t.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: `SplitMate invitation: ${groupName}`,
    text: accepted ? `${inviter} added you to "${groupName}". Log in to view the group.` : `${inviter} invited you to join "${groupName}". Log in to SplitMate and choose Accept or Reject under My Invitations. You join only if you accept.`
  });
  return {
    sent: true
  };
};
