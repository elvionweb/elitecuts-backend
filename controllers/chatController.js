import asyncHandler from 'express-async-handler';

export const processChat = asyncHandler(async (req, res) => {
    const { message } = req.body;
    if (!message) return res.json({ reply: "Please ask me something!" });

    const msg = message.toLowerCase();

    if (msg.includes('price') || msg.includes('cost')) {
        return res.json({ reply: "Our services start around ₦3,000 for standard cuts up to ₦10,000+ for premiums. Check the Services menu!" });
    }
    if (msg.includes('book') || msg.includes('appointment')) {
        return res.json({ reply: "Click the Book Now button or visit our booking section to secure your slot." });
    }
    if (msg.includes('location') || msg.includes('address')) {
        return res.json({ reply: "We are located in Benin City, Edo State, Nigeria." });
    }
    if (msg.includes('hours') || msg.includes('open')) {
        return res.json({ reply: "We are open Monday–Saturday, 9am–6pm" });
    }
    
    return res.json({ reply: "Please contact us on WhatsApp: wa.me/2347068826788" });
});
