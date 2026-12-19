"""Company details and site settings for the IRS Srl website.

This is the only file to edit when the company sends its official details.
A value of None means "not received yet": the page then shows a visible
"to be confirmed" marker, and the build refuses to make a launch version
(PREVIEW = False) while any required value is still None.
"""

# While True, search engines are asked not to index the pages and missing
# company details are allowed. Set to False only for the public launch.
PREVIEW = True

# Address the finished site will live at, without a trailing slash.
# Used for canonical links, the sitemap and social previews.
SITE_URL = "https://nalupurapattil.github.io/irssrl-website/v2"

COMPANY_NAME = "IRS Srl"

# Official contact details. Replace None with the real values.
PHONE = None            # As it should be dialled, e.g. "+39 02 1234 5678"
EMAIL = None            # Inbox that receives enquiries, e.g. "info@example.it"
ADDRESS_STREET = None   # e.g. "Via Roma 1"
ADDRESS_POSTCODE = None # e.g. "20100"
ADDRESS_CITY = None     # e.g. "Milano"
ADDRESS_PROVINCE = None # Two-letter code, e.g. "MI"
VAT_NUMBER = None       # Partita IVA, e.g. "IT01234567890"

# Where the contact form sends enquiries. It must be a form service or
# server script that accepts a POST of form fields and forwards them to EMAIL
# (for example a Formspree form URL). Only its public URL goes here: never
# put passwords or private API keys in this file, because it ends up in the
# page. With None, the form opens the visitor's email app instead, or, if
# EMAIL is also None, explains that the form is not active yet.
FORM_ENDPOINT = None

# Values that must be filled in before launch, with the name shown in errors.
REQUIRED_FOR_LAUNCH = {
    "PHONE": PHONE,
    "EMAIL": EMAIL,
    "ADDRESS_STREET": ADDRESS_STREET,
    "ADDRESS_POSTCODE": ADDRESS_POSTCODE,
    "ADDRESS_CITY": ADDRESS_CITY,
    "VAT_NUMBER": VAT_NUMBER,
    "FORM_ENDPOINT": FORM_ENDPOINT,
}
