export const sendOTPEmail = async (
    transporter,
    email,
    otp
) => {
  // console.log("Sending OTP to:", email);
  // console.log("OTP:", otp);

  if (!emailTransporter) {
    throw new Error("Email service not configured");
  }

  await transporter.sendMail({
    from: `"Smart Expense Tracker" <${EMAIL_USER}>`,
    to: email,
    subject: "Verify Your Email Address",

    html: `
  <div style="
    background:#f4f7f6;
    padding:40px 20px;
    font-family:Arial,sans-serif;
  ">

    <div style="
      max-width:600px;
      margin:auto;
      background:white;
      border-radius:16px;
      overflow:hidden;
      box-shadow:0 8px 24px rgba(0,0,0,0.08);
    ">

      <div style="
        background:#2B5A41;
        padding:24px;
        text-align:center;
        color:white;
      ">
        <h1 style="margin:0;">
          Smart Expense Tracker
        </h1>
      </div>

      <div style="padding:40px;">

        <h2 style="
          color:#1A1D1A;
          margin-top:0;
        ">
          Verify Your Email
        </h2>

        <p style="
          color:#5C665D;
          line-height:1.7;
        ">
          Thank you for creating an account with Smart Expense Tracker.
          Please use the verification code below to complete your registration.
        </p>

        <div style="
          text-align:center;
          margin:35px 0;
        ">
          <div style="
            display:inline-block;
            background:#F7F8F6;
            border:2px dashed #2B5A41;
            border-radius:12px;
            padding:18px 40px;
            font-size:34px;
            font-weight:700;
            letter-spacing:8px;
            color:#2B5A41;
          ">
            ${otp}
          </div>
        </div>

        <p style="
          color:#5C665D;
          line-height:1.7;
        ">
          This code will expire in
          <strong>5 minutes</strong>.
        </p>

        <p style="
          color:#5C665D;
          line-height:1.7;
        ">
          If you did not request this verification,
          you can safely ignore this email.
        </p>

      </div>

      <div style="
        background:#F7F8F6;
        padding:20px;
        text-align:center;
        color:#777;
        font-size:13px;
      ">
        © 2026 Smart Expense Tracker<br/>
        Secure Personal Finance Management
      </div>

    </div>

  </div>
  `,
  });
};

export const sendForgotPasswordEmail = async (
    transporter,
    email,
    otp
) => {
  console.log("Sending Password Reset OTP to:", email);
  console.log("OTP:", otp);

  if (!emailTransporter) {
    throw new Error("Email service not configured");
  }

  await transporter.sendMail({
    from: `"Smart Expense Tracker" <${EMAIL_USER}>`,
    to: email,
    subject: "🔒 Password Reset Request",

    html: `
    <div style="
      background:#f4f7f6;
      padding:40px 20px;
      font-family:Arial,sans-serif;
    ">

      <div style="
        max-width:600px;
        margin:auto;
        background:white;
        border-radius:16px;
        overflow:hidden;
        box-shadow:0 8px 24px rgba(0,0,0,0.08);
      ">

        <div style="
          background:#2B5A41;
          padding:24px;
          text-align:center;
          color:white;
        ">
          <h1 style="margin:0;">
            Smart Expense Tracker
          </h1>
        </div>

        <div style="padding:40px;">

          <h2 style="
            color:#1A1D1A;
            margin-top:0;
          ">
            Reset Your Password
          </h2>

          <p style="
            color:#5C665D;
            line-height:1.7;
          ">
            We received a request to reset the password for your
            Smart Expense Tracker account.
          </p>

          <p style="
            color:#5C665D;
            line-height:1.7;
          ">
            Use the OTP below to continue:
          </p>

          <div style="
            text-align:center;
            margin:35px 0;
          ">
            <div style="
              display:inline-block;
              background:#FFF4E5;
              border:2px solid #FF9800;
              border-radius:12px;
              padding:18px 40px;
              font-size:34px;
              font-weight:700;
              letter-spacing:8px;
              color:#E65100;
            ">
              ${otp}
            </div>
          </div>

          <p style="
            color:#5C665D;
            line-height:1.7;
          ">
            This OTP will expire in
            <strong>5 minutes</strong>.
          </p>

          <p style="
            color:#D32F2F;
            line-height:1.7;
          ">
            If you didn't request a password reset,
            please ignore this email. Your password will remain unchanged.
          </p>

        </div>

        <div style="
          background:#F7F8F6;
          padding:20px;
          text-align:center;
          color:#777;
          font-size:13px;
        ">
          © 2026 Smart Expense Tracker<br/>
          Secure Personal Finance Management
        </div>

      </div>

    </div>
    `,
  });
};

export const sendDeleteAccountOTPEmail = async (
    transporter,
    email,
    otp
) => {
  if (!emailTransporter) {
    throw new Error("Email service not configured");
  }

  await transporter.sendMail({
    from: `"Smart Expense Tracker" <${EMAIL_USER}>`,
    to: email,
    subject: "Delete Account Verification",

    html: `
    <div style="background:#f4f7f6;padding:40px;font-family:Arial">

      <div style="max-width:600px;margin:auto;background:white;
                  border-radius:16px;padding:40px;">

        <h1 style="color:#C62828">
          Delete Account Verification
        </h1>

        <p>
          We received a request to permanently delete your
          Smart Expense Tracker account.
        </p>

        <p>
          Use the OTP below to continue:
        </p>

        <div
          style="
            font-size:36px;
            letter-spacing:8px;
            font-weight:bold;
            color:#C62828;
            text-align:center;
            margin:30px 0;
          "
        >
          ${otp}
        </div>

        <p>
          This OTP is valid for
          <strong>5 minutes</strong>.
        </p>

        <p style="color:red">
          If you didn't request account deletion,
          simply ignore this email.
        </p>

      </div>

    </div>
    `,
  });
};