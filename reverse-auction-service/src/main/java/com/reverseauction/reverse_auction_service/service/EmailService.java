package com.reverseauction.reverse_auction_service.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

  private final JavaMailSender mailSender;

  @Value("${spring.mail.username}")
  private String fromEmail;

  @Value("${app.base.url}")
  private String appBaseUrl;

  @Async
  public void sendSimpleEmail(String to, String subject, String text) {
    SimpleMailMessage message = new SimpleMailMessage();
    message.setFrom(fromEmail);
    message.setTo(to);
    message.setSubject(subject);
    message.setText(text);

    mailSender.send(message);
  }

  @Async
  public void sendHtmlEmail(String to, String subject, String htmlContent) {
    MimeMessage message = mailSender.createMimeMessage();

    try {
      MimeMessageHelper helper = new MimeMessageHelper(message, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED,
          "UTF-8");

      helper.setFrom(fromEmail);
      helper.setTo(to);
      helper.setSubject(subject);
      helper.setText(htmlContent, true);

      mailSender.send(message);
    } catch (MessagingException e) {
      throw new RuntimeException("Failed to send HTML email", e);
    }
  }

  public void sendWelcomeEmail(String userEmail, String userName) {
    sendHtmlEmail(
        userEmail,
        "Welcome to Reverse Auction Platform!",
        buildWelcomeEmailHtml(userName));
  }

  public void sendNewBidNotification(
      String clientEmail,
      String clientName,
      String requestTitle,
      String providerName,
      String bidAmount) {
    sendHtmlEmail(
        clientEmail,
        "New Bid Received on Your Request: " + requestTitle,
        buildNewBidEmailHtml(clientName, requestTitle, providerName, bidAmount));
  }

  public void sendBidAcceptedNotification(
      String providerEmail,
      String providerName,
      String requestTitle,
      String clientName) {
    sendHtmlEmail(
        providerEmail,
        "Congratulations! Your Bid Was Accepted",
        buildBidAcceptedEmailHtml(providerName, requestTitle, clientName));
  }

  public void sendPaymentReceivedNotification(
      String providerEmail,
      String providerName,
      String amount,
      String requestTitle) {
    sendHtmlEmail(
        providerEmail,
        "Payment Received: $" + amount,
        buildPaymentReceivedEmailHtml(providerName, amount, requestTitle));
  }

  // ================= EMAIL TEMPLATES =================

  private String buildWelcomeEmailHtml(String userName) {
    return """
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#3B82F6;">Welcome to Reverse Auction Platform!</h2>
            <p>Hi %s,</p>
            <p>Thank you for joining our platform. We're excited to have you onboard!</p>
            <a href="%s"
               style="display:inline-block;padding:10px 20px;
                      background:#3B82F6;color:#fff;
                      text-decoration:none;border-radius:5px;">
               Visit Platform
            </a>
            <p style="margin-top:30px;color:#666;">
              Best regards,<br/>The Reverse Auction Team
            </p>
          </div>
        </body>
        </html>
        """.formatted(userName, appBaseUrl);
  }

  private String buildNewBidEmailHtml(
      String clientName,
      String requestTitle,
      String providerName,
      String bidAmount) {
    return """
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#3B82F6;">New Bid Received!</h2>
            <p>Hi %s,</p>
            <p>New bid on <strong>%s</strong></p>
            <p><strong>Provider:</strong> %s</p>
            <p><strong>Bid Amount:</strong> ₹%s</p>
            <a href="%s/requests"
               style="display:inline-block;padding:10px 20px;
                      background:#10B981;color:#fff;
                      text-decoration:none;border-radius:5px;">
               View Bid
            </a>
          </div>
        </body>
        </html>
        """.formatted(clientName, requestTitle, providerName, bidAmount, appBaseUrl);
  }

  private String buildBidAcceptedEmailHtml(
      String providerName,
      String requestTitle,
      String clientName) {
    return """
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#10B981;">🎉 Bid Accepted!</h2>
            <p>Hi %s,</p>
            <p>Your bid for <strong>%s</strong> was accepted by %s.</p>
            <a href="%s/dashboard"
               style="display:inline-block;padding:10px 20px;
                      background:#3B82F6;color:#fff;
                      text-decoration:none;border-radius:5px;">
               Go to Dashboard
            </a>
          </div>
        </body>
        </html>
        """.formatted(providerName, requestTitle, clientName, appBaseUrl);
  }

  private String buildPaymentReceivedEmailHtml(
      String providerName,
      String amount,
      String requestTitle) {
    return """
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#10B981;">💰 Payment Received!</h2>
            <p>Hi %s,</p>
            <p>₹%s received for <strong>%s</strong></p>
            <a href="%s/earnings"
               style="display:inline-block;padding:10px 20px;
                      background:#3B82F6;color:#fff;
                      text-decoration:none;border-radius:5px;">
               View Earnings
            </a>
          </div>
        </body>
        </html>
        """.formatted(providerName, amount, requestTitle, appBaseUrl);
  }
}
