const nodemailer = require('nodemailer');
const { isEmail } = require('validator');

// Enhanced transporter configuration with fail-safes
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'shobrajverma70@gmail.com',
        pass: process.env.EMAIL_PASS || 'pfwbhomaixiofmoc'
    },
    tls: { rejectUnauthorized: false }
});

const sendTaskAssignmentEmail = async ({
    projectName,
    engineerName,
    subEngineerName,
    subEngineerEmail,
    taskDetails
}) => {
    // Validate email format first
    if (!isEmail(emailData.subEngineerEmail)) {
        console.error('Invalid email:', emailData.subEngineerEmail);
        return {
            success: false,
            error: `INVALID_EMAIL: ${emailData.subEngineerEmail}`
        };
    }

    try {
        console.log('Attempting to send email to:', emailData.subEngineerEmail);
        const mailOptions = {
            from: `Task System <${process.env.EMAIL_USER || 'shobrajverma70@gmail.com'}>`,
            to: emailData.subEngineerEmail,
            subject: `New Task Assignment - Project: ${emailData.projectName}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                    <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <img src="https://www.esbee-electrotech.com/upload/logo/ESBEE_EPS_logo.png" alt="ELECTROTECH LLP Logo" style="max-width: 120px; margin-bottom: 10px;" />
                            <div style="color: #1ca12d; font-size: 22px; font-weight: bold; margin-bottom: 10px;">ELECTROTECH LLP</div>
                            <h1 style="color: #d32f2f; margin: 0; font-size: 24px;">New Task Assignment</h1>
                        </div>
                        
                        <div style="margin-bottom: 25px;">
                            <h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Dear ${subEngineerName},</h2>
                            <p style="color: #666; line-height: 1.6; margin: 0;">
                                You have been assigned a new task by ${engineerName} for the project:
                            </p>
                        </div>
                        
                        <div style="background-color: #fff3e0; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800; margin-bottom: 25px;">
                            <h3 style="color: #e65100; margin: 0 0 15px 0; font-size: 16px;">Project Details:</h3>
                            <p style="color: #333; margin: 0; font-weight: bold;">Project Name: ${projectName}</p>
                        </div>
                        
                        <div style="background-color: #ffebee; padding: 20px; border-radius: 8px; border-left: 4px solid #f44336; margin-bottom: 25px;">
                            <h3 style="color: #c62828; margin: 0 0 15px 0; font-size: 16px;">Assigned Task:</h3>
                            <p style="color: #333; margin: 0;">${taskDetails}</p>
                        </div>
                        
                        <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
                            <h3 style="color: #2e7d32; margin: 0 0 15px 0; font-size: 16px;">Action Required:</h3>
                            <p style="color: #333; margin: 0; line-height: 1.6;">
                                Please review the task details and update your progress in the system.
                            </p>
                        </div>
                        
                        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                            <p style="color: #999; font-size: 12px; margin: 0;">
                                This is an automated message from the Task Management System.
                                <br>
                                Please do not reply to this email.
                            </p>
                        </div>
                    </div>
                </div>
            `,
            // Add text version for email clients that don't support HTML
            text: `
                New Task Assignment - ${projectName}
                Dear ${subEngineerName},
                You have been assigned a new task by ${engineerName}.
                
                Project: ${projectName}
                Task Details: ${taskDetails}
                
                Please log in to the system to acknowledge.
            `
        };

        // Verify connection configuration first
        await transporter.verify();
        console.log('SMTP connection verified');

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent! Message ID:', info.messageId);
        return { success: true };
    } catch (error) {
        console.error('SMTP FAILURE:', {
            error: error.message,
            code: error.code,
            response: error.response
        });
        return {
            success: false,
            error: `SMTP_ERROR: ${error.code || error.message}`
        };
    }
};

module.exports = { sendTaskAssignmentEmail };