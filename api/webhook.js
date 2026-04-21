module.exports = (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const event = req.body;

  console.log('Webhook received:', JSON.stringify(event, null, 2));

  if (event.meta && event.meta.event_name) {
    const eventName = event.meta.event_name;
    console.log(`Processing ${eventName} event`);

    switch (eventName) {
      case 'order_created':
        console.log('New order received:', event.data);
        break;
      case 'license_key_created':
        console.log('License created:', event.data);
        break;
      default:
        console.log('Unhandled event:', eventName);
    }
  }

  res.status(200).json({ received: true });
};
