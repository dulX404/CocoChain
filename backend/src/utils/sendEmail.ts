import nodemailer from "nodemailer";

interface EmailOption {
    to: string;
    subject: string;
    text: string;
}

export const sendEmail = async ({ to, subject, text } : EmailOption) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PWD,
        },
    });

    const mailOptions = {
        from: process.env.SMTP_USER,
        to,
        subject,
        text,
    };

    await transporter.sendMail(mailOptions);
};