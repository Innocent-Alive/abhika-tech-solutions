import { useState } from "react";

const initial = { name: "", email: "", message: "", botcheck: "" };

export default function ContactForm() {
  const [formData, setFormData] = useState(initial);
  const [buttonText, setButtonText] = useState("Send Message");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setButtonText("Sending...");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: "c6e95106-1ee1-48e9-8b15-646fdb1f4402",
          ...formData,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setButtonText("Sent!");
        setFormData(initial);
      } else {
        setButtonText("Failed. Try Again");
      }
    } catch {
      setButtonText("Error. Try Again");
    }

    setTimeout(() => {
      setButtonText("Send Message");
      setIsSubmitting(false);
    }, 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div data-field>
        <label htmlFor="name" className="mb-2 block text-sm font-semibold text-primary">
          Name
        </label>
        <input id="name" className="field" name="name" value={formData.name} onChange={handleChange} required autoComplete="name" />
      </div>
      <div data-field>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold text-primary">
          Email
        </label>
        <input id="email" className="field" type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" />
      </div>
      <div data-field>
        <label htmlFor="message" className="mb-2 block text-sm font-semibold text-primary">
          Message
        </label>
        <textarea id="message" className="field min-h-36" name="message" value={formData.message} onChange={handleChange} required rows="5" />
      </div>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div data-field>
        <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting} aria-live="polite">
          {buttonText}
        </button>
      </div>
    </form>
  );
}
