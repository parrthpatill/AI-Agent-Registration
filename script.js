document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registration-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = document.querySelector('.btn-text');
  const spinner = document.querySelector('.spinner');
  const registrationScreen = document.getElementById('registration-screen');
  const successScreen = document.getElementById('success-screen');
  const formError = document.getElementById('formError');

  // Elements
  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');

  // Error elements
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const phoneError = document.getElementById('phoneError');

  // Configuration - THESE NEED TO BE UPDATED BY THE USER
  const config = {
    // 1. Google Form POST URL (Change the /viewform at the end of the form link to /formResponse)
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSclkqaAcbk93XFivcKZ6mBuRNCAtqEYsmqOIKru1n8BY7fiKA/formResponse',

    // 2. Google Form Entry IDs (Found by inspecting the Google Form HTML)
    entries: {
      name: 'entry.938310752',    // REPLACE XXXXXX with the actual entry ID for "Name"
      email: 'entry.603353210',   // REPLACE YYYYYY with the actual entry ID for "Email"
      phone: 'entry.1994918545'    // REPLACE ZZZZZZ with the actual entry ID for "Phone"
    },

    // 3. Google Apps Script Web App URL
    appsScriptWebhookUrl: 'https://script.google.com/macros/s/AKfycbwAS5SQzsT7FLd6sUnOYKM_WywOU2IVDDMDODACcXe-M_r_u-uKay3jQC8816nPgGArqQ/exec' // REPLACE with Web App URL
  };

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const validatePhone = (phone) => {
    return /^\d{10}$/.test(phone);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset errors
    nameError.style.display = 'none';
    emailError.style.display = 'none';
    phoneError.style.display = 'none';
    formError.textContent = '';

    let isValid = true;

    // Validate Name
    if (!fullName.value.trim()) {
      nameError.style.display = 'block';
      isValid = false;
    }

    // Validate Email
    if (!validateEmail(email.value.trim())) {
      emailError.style.display = 'block';
      isValid = false;
    }

    // Validate Phone
    if (!validatePhone(phone.value.trim())) {
      phoneError.style.display = 'block';
      isValid = false;
    }

    if (!isValid) return;

    // Set loading state
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    spinner.classList.remove('hidden');

    try {
      // 1. Submit to Google Form (Using FormData and no-cors)
      if (config.entries.name !== 'entry.XXXXXX') {
        const formData = new URLSearchParams();
        formData.append(config.entries.name, fullName.value.trim());
        formData.append(config.entries.email, email.value.trim());
        formData.append(config.entries.phone, phone.value.trim());

        // We use fetch with mode: 'no-cors' because Google Forms doesn't support CORS for forms.
        // This means we won't get a readable response, but the data will be submitted.
        await fetch(config.googleFormUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData.toString()
        });
      } else {
        console.warn("Skipping Google Form submission - Entry IDs not configured.");
      }

      // 2. Trigger Google Apps Script Webhook
      if (config.appsScriptWebhookUrl !== 'https://script.google.com/macros/s/AKfycbwAS5SQzsT7FLd6sUnOYKM_WywOU2IVDDMDODACcXe-M_r_u-uKay3jQC8816nPgGArqQ/exec') {
        const webhookData = {
          name: fullName.value.trim(),
          email: email.value.trim(),
          phone: phone.value.trim()
        };

        await fetch(config.appsScriptWebhookUrl, {
          method: 'POST',
          // Apps Script Web Apps usually support CORS or can accept plain requests
          // If CORS issues occur, 'no-cors' mode or text/plain generic endpoints can be used.
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(webhookData)
        });
      } else {
        console.warn("Skipping Webhook - Apps Script Web App URL not configured.");
      }

      // Show Success Screen
      registrationScreen.classList.add('hidden');
      registrationScreen.classList.remove('fade-in');
      successScreen.classList.remove('hidden');
      successScreen.classList.add('fade-in');

    } catch (error) {
      console.error('Submission failed:', error);
      formError.textContent = 'Oops! Something went wrong. Please try again.';

      // Reset button
      submitBtn.disabled = false;
      btnText.classList.remove('hidden');
      spinner.classList.add('hidden');
    }
  });

});
