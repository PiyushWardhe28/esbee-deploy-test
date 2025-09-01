const nodemailer = require('nodemailer');

// Create transporter (you'll need to configure this with your email service)
const transporter = nodemailer.createTransport({
    service: 'gmail', // or your email service
    auth: {
        user: process.env.EMAIL_USER || 'shobrajverma70@gmail.com',
        pass: process.env.EMAIL_PASS || 'pfwbhomaixiofmoc'
    }
});

const sendAlertEmail = async (engineerEmail, engineerName, projectName, pendingActivities) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'shobrajverma70@gmail.com',
            to: engineerEmail,
            subject: `🚨 URGENT: Pending Activities Alert - Project: ${projectName}`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="https://www.esbee-electrotech.com/upload/logo/ESBEE_EPS_logo.png" alt="ELECTROTECH LLP Logo" style="max-width: 120px; margin-bottom: 10px;" />
              <div style="color: #1ca12d; font-size: 22px; font-weight: bold; margin-bottom: 10px;">ELECTROTECH LLP</div>
              <h1 style="color: #d32f2f; margin: 0; font-size: 24px;">⚠️ Pending Activities Alert</h1>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Dear ${engineerName},</h2>
              <p style="color: #666; line-height: 1.6; margin: 0;">
                This is an automated alert to notify you about pending activities in your assigned project.
              </p>
            </div>
            
            <div style="background-color: #fff3e0; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800; margin-bottom: 25px;">
              <h3 style="color: #e65100; margin: 0 0 15px 0; font-size: 16px;">Project Details:</h3>
              <p style="color: #333; margin: 0; font-weight: bold;">Project Name: ${projectName}</p>
            </div>
            
            <div style="background-color: #ffebee; padding: 20px; border-radius: 8px; border-left: 4px solid #f44336; margin-bottom: 25px;">
              <h3 style="color: #c62828; margin: 0 0 15px 0; font-size: 16px;">Pending Activities:</h3>
              <ul style="color: #333; margin: 0; padding-left: 20px;">
                ${pendingActivities.map(activity => `
                  <li style="margin-bottom: 8px;">
                    <strong>${activity.name}</strong>
                    ${activity.endDate ? `<br><span style="color: #666; font-size: 14px;">Deadline: ${new Date(activity.endDate).toLocaleDateString()}</span>` : ''}
                  </li>
                `).join('')}
              </ul>
            </div>
            
            <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
              <h3 style="color: #2e7d32; margin: 0 0 15px 0; font-size: 16px;">Required Action:</h3>
              <p style="color: #333; margin: 0; line-height: 1.6;">
                Please review and complete the pending activities as soon as possible to ensure project timelines are met.
                <br><br>
                <strong>Note:</strong> This is an automated alert. Please log into the system to update activity status.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px; margin: 0;">
                This is an automated message from the Product Planning and Development System.
                <br>
                Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Alert email sent successfully:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending alert email:', error);
        if (error && error.response) {
            console.error('Nodemailer error response:', error.response);
        }
        if (error && error.stack) {
            console.error('Nodemailer error stack:', error.stack);
        }
        return { success: false, error: error.message, fullError: error };
    }
};

module.exports = { sendAlertEmail };