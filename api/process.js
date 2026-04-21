module.exports = (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, xml } = req.body;

  if (!xml || typeof xml !== 'string') {
    return res.status(400).json({ error: 'XML string is required' });
  }

  try {
    let result;

    switch (action) {
      case 'format':
        result = formatXML(xml);
        break;
      case 'minify':
        result = minifyXML(xml);
        break;
      case 'validate':
        result = validateXML(xml);
        break;
      default:
        return res.status(400).json({ error: 'Invalid action. Use: format, minify, validate' });
    }

    res.status(200).json({
      success: true,
      action,
      result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

function formatXML(xml) {
  let formatted = '';
  let indent = 0;
  const tab = '  ';

  xml = xml.replace(/>\s*</g, '><');

  for (let i = 0; i < xml.length; i++) {
    const char = xml[i];
    const nextChar = xml[i + 1];

    if (char === '<' && nextChar !== '/' && nextChar !== '!' && nextChar !== '?') {
      if (formatted.length > 0) {
        formatted += '\n' + tab.repeat(indent);
      }
      formatted += char;
      indent++;
    } else if (char === '<' && nextChar === '/') {
      indent--;
      if (formatted.length > 0 && !formatted.endsWith('\n')) {
        formatted += '\n' + tab.repeat(indent);
      } else if (formatted.length > 0) {
        formatted += tab.repeat(indent);
      }
      formatted += char;
    } else {
      formatted += char;
    }
  }

  return formatted;
}

function minifyXML(xml) {
  return xml.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
}

function validateXML(xml) {
  const errors = [];
  const stack = [];
  const tagRegex = /<\/?([a-zA-Z_][a-zA-Z0-9_-]*)[^>]*>/g;
  let match;

  while ((match = tagRegex.exec(xml)) !== null) {
    const fullTag = match[0];
    const tagName = match[1];
    const isClosing = fullTag.startsWith('</');
    const isSelfClosing = fullTag.endsWith('/>');

    if (isClosing) {
      if (stack.length === 0) {
        errors.push(`Closing tag </${tagName}> without opening tag`);
      } else if (stack[stack.length - 1] !== tagName) {
        errors.push(`Mismatched tags: expected </${stack[stack.length - 1]}> but found </${tagName}>`);
      } else {
        stack.pop();
      }
    } else if (!isSelfClosing) {
      stack.push(tagName);
    }
  }

  while (stack.length > 0) {
    errors.push(`Unclosed tag: <${stack.pop()}>`);
  }

  return {
    valid: errors.length === 0,
    errors: errors,
    message: errors.length === 0 ? 'XML is valid' : `Found ${errors.length} error(s)`
  };
}
