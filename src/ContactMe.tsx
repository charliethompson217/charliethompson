import { useRef, useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';

export default function ContactMe() {
  const [warning, setWarning] = useState('');
  const [status, setStatus] = useState('');
  const form = useRef<HTMLFormElement>(null);

  const sendEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setWarning('');
    setStatus('');

    if (!form.current) {
      return;
    }

    emailjs.sendForm(
      'service_5wpq22y',
      'template_v7jwypd',
      form.current,
      { publicKey: '6NZH6iulNjK-z6ENA' },
    ).then(() => {
      setStatus('Email sent successfully.');
      form.current?.reset();
    }, () => {
      setWarning('Email failed to send. Please try again.');
    });
  };

  return (
    <div className="contact-form-page">
      <div className="contact-form">
        <form ref={form} onSubmit={sendEmail}>
          <div className="contact-intro">
            <p className="eyebrow">Contact</p>
            <h1>Let&apos;s talk.</h1>
            <p>Have a project in mind or just want to say hello? Send me a note.</p>
          </div>

          <label htmlFor="from-name">Name</label>
          <input id="from-name" type="text" name="from_name" placeholder="Your name" required />

          <label htmlFor="user-email">Email</label>
          <input id="user-email" type="email" name="user_email" placeholder="you@example.com" required />

          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" placeholder="Tell me a little about it" required />

          <input type="submit" value="Send message" />
          {warning && <p className="warning" role="alert">{warning}</p>}
          {status && <p className="contact-status" role="status">{status}</p>}
        </form>
      </div>
    </div>
  );
}
