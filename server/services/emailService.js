// server/services/emailService.js
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  /**
   * Send email
   * @param {Object} options - Email options
   */
  async sendEmail(options) {
    try {
      const mailOptions = {
        from: `"ExamPilot" <${process.env.EMAIL_FROM}>`,
        to: options.to,
        subject: options.subject,
        html: options.html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('❌ Email send error:', error);
      throw error;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to ExamPilot! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>Thank you for joining ExamPilot! We're excited to have you on board.</p>
            <p>With ExamPilot, you can:</p>
            <ul>
              <li>Practice with hundreds of exams across various subjects</li>
              <li>Track your performance with detailed analytics</li>
              <li>Compete with other students on leaderboards</li>
              <li>Get instant results and feedback</li>
            </ul>
            <a href="${process.env.FRONTEND_URL}/student/dashboard" class="button">Get Started</a>
          </div>
          <div class="footer">
            <p>© 2024 ExamPilot. All rights reserved.</p>
            <p>If you didn't create this account, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: user.email,
      subject: 'Welcome to ExamPilot! 🚀',
      html
    });
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(user, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verify Your Email</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>Please verify your email address to activate your ExamPilot account.</p>
            <p>Click the button below to verify your email:</p>
            <a href="${verificationUrl}" class="button">Verify Email</a>
            <p style="margin-top: 20px;">Or copy this link: <br> ${verificationUrl}</p>
            <p>This link will expire in 24 hours.</p>
          </div>
          <div class="footer">
            <p>© 2024 ExamPilot. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: user.email,
      subject: 'Verify Your Email - ExamPilot',
      html
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(user, token) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset Your Password</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>We received a request to reset your password.</p>
            <p>Click the button below to create a new password:</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <p style="margin-top: 20px;">Or copy this link: <br> ${resetUrl}</p>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 ExamPilot. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: user.email,
      subject: 'Reset Your Password - ExamPilot',
      html
    });
  }

  /**
   * Send exam result email
   */
  async sendExamResultEmail(user, exam, result) {
    const resultUrl = `${process.env.FRONTEND_URL}/student/result/${result._id}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .stats { display: flex; justify-content: space-around; margin: 30px 0; }
          .stat-item { text-align: center; }
          .stat-value { font-size: 32px; font-weight: bold; color: #6366f1; }
          .stat-label { color: #6b7280; margin-top: 5px; }
          .button { display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Your Exam Results Are Ready! 📊</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>Your results for <strong>${exam.title}</strong> are now available.</p>
            
            <div class="stats">
              <div class="stat-item">
                <div class="stat-value">${result.score}/${result.totalMarks}</div>
                <div class="stat-label">Score</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">${result.percentage.toFixed(1)}%</div>
                <div class="stat-label">Percentage</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">#${result.rank || 'N/A'}</div>
                <div class="stat-label">Rank</div>
              </div>
            </div>
            
            <div style="text-align: center;">
              <a href="${resultUrl}" class="button">View Detailed Results</a>
            </div>
          </div>
          <div class="footer">
            <p>© 2024 ExamPilot. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: user.email,
      subject: `Your Results: ${exam.title} - ExamPilot`,
      html
    });
  }

  /**
   * Send exam reminder email
   */
  async sendExamReminderEmail(user, exam) {
    const examUrl = `${process.env.FRONTEND_URL}/student/exam/${exam._id}`;
    const startDate = new Date(exam.startDate).toLocaleString();
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          .detail-row:last-child { border-bottom: none; }
          .button { display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Exam Reminder ⏰</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>This is a reminder for your upcoming exam:</p>
            
            <div class="details">
              <div class="detail-row">
                <strong>Exam:</strong>
                <span>${exam.title}</span>
              </div>
              <div class="detail-row">
                <strong>Category:</strong>
                <span>${exam.category}</span>
              </div>
              <div class="detail-row">
                <strong>Duration:</strong>
                <span>${exam.duration} minutes</span>
              </div>
              <div class="detail-row">
                <strong>Questions:</strong>
                <span>${exam.totalQuestions}</span>
              </div>
              <div class="detail-row">
                <strong>Start Time:</strong>
                <span>${startDate}</span>
              </div>
            </div>
            
            <div style="text-align: center;">
              <a href="${examUrl}" class="button">Go to Exam</a>
            </div>
          </div>
          <div class="footer">
            <p>© 2024 ExamPilot. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: user.email,
      subject: `Reminder: ${exam.title} starts soon! - ExamPilot`,
      html
    });
  }
}

module.exports = new EmailService();