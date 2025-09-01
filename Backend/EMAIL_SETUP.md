# Email Configuration Setup

## Prerequisites
1. Install nodemailer: `npm install nodemailer`
2. Create a `.env` file in the Backend directory

## Email Configuration

Add the following variables to your `.env` file:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### For Gmail:
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security > 2-Step Verification > App passwords
   - Generate a new app password for "Mail"
   - Use this password in EMAIL_PASS

### For Other Email Providers:
Update the transporter configuration in `utils/emailService.js`:

```javascript
const transporter = nodemailer.createTransporter({
  service: 'shobrajverma70@gmail.com', // e.g., 'outlook', 'yahoo'
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## Email Template
The alert email includes:
- Professional HTML formatting
- Project details
- List of pending activities
- Engineer contact information
- Clear call-to-action

## Testing
1. Start the backend server
2. Navigate to the Project Follow-up Page
3. Select a project with pending activities
4. Click the "✓ Yes" button to send an alert email