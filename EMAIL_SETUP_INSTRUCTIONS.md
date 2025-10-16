# Contact Form Email Setup Instructions

The contact form is now configured to send emails to **rapsappservice@gmail.com**.

## Setup Steps:

### Option 1: Using Web3Forms (Recommended - Free & Easy)

1. Go to [https://web3forms.com](https://web3forms.com)
2. Sign up for a free account
3. Get your Access Key
4. Open `src/pages/ContactPage.tsx`
5. Replace `YOUR_WEB3FORMS_ACCESS_KEY` on line ~90 with your actual access key
6. Done! The form will now send emails to rapsappservice@gmail.com

### Option 2: Using EmailJS

1. Install EmailJS:
   ```bash
   npm install @emailjs/browser
   ```

2. Go to [https://www.emailjs.com](https://www.emailjs.com) and sign up
3. Get your:
   - Service ID
   - Template ID  
   - Public Key

4. Update the code in `ContactPage.tsx`:
   ```typescript
   import emailjs from '@emailjs/browser';
   
   // In handleSubmit function:
   emailjs.send(
     'YOUR_SERVICE_ID',
     'YOUR_TEMPLATE_ID',
     {
       to_email: 'rapsappservice@gmail.com',
       from_name: formData.name,
       from_email: formData.email,
       // ... other fields
     },
     'YOUR_PUBLIC_KEY'
   )
   ```

## Form Features:

✅ Full validation for all fields:
- Name (min 2 characters)
- Email (valid email format)
- Phone (10-digit number)
- Subject (required)
- Message (min 10 characters)

✅ Preferred response method with radio buttons:
- Email (with icon)
- Phone Call (with icon)
- SMS (with icon)
- WhatsApp (with icon)

✅ Error messages display under each field
✅ Automatic email to rapsappservice@gmail.com
✅ Success/Error notifications
✅ Form resets after successful submission

## Testing:

To test the form without setting up email service, the current code will show success after 2 seconds delay. The form data is logged to console.

Once you add the Web3Forms access key, it will actually send real emails!
