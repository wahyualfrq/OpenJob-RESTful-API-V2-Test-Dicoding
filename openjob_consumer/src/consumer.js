require('dotenv').config();
const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  host: process.env.PGHOST,
  port: process.env.PGPORT,
});

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

const init = async () => {
  try {
    const url = process.env.AMQP_URL || `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASSWORD}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;
    const connection = await amqp.connect(url);
    const channel = await connection.createChannel();

    const queue = 'export:applications';
    await channel.assertQueue(queue, {
      durable: true,
    });

    console.log(`Waiting for messages in ${queue}`);

    channel.consume(queue, async (message) => {
      try {
        const { jobId, targetEmail } = JSON.parse(message.content.toString());

        const query = `
          SELECT 
            a.id,
            a.status,
            a.created_at as application_date,
            u_applicant.email as applicant_email,
            u_applicant.name as applicant_name
          FROM applications a
          JOIN users u_applicant ON a.user_id = u_applicant.id
          WHERE a.job_id = $1
        `;

        const result = await pool.query(query, [jobId]);
        const applications = result.rows;

        const mailOptions = {
          from: 'OpenJob <noreply@openjob.com>',
          to: targetEmail,
          subject: 'Export Applications',
          text: `Attached are the applications for job ${jobId}.`,
          attachments: [
            {
              filename: 'applications.json',
              content: JSON.stringify(applications, null, 2),
            },
          ],
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent to: ${targetEmail}`);

        channel.ack(message);
      } catch (error) {
        console.error('Error processing message:', error);
      }
    });
  } catch (error) {
    console.error('Failed to start consumer:', error);
  }
};

init();
