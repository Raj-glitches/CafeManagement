const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { sendOtpEmail } = require('../utils/sendEmail');

// OTP helpers
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const setOTP = async (user, otp) => {
  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
  await user.save({ validateBeforeSave: false });
};

// ==================== SIGNUP ====================
const signup = async (req, res) => {
  try {
    console.log('[SIGNUP] Request body:', req.body);
    
    const { name, email, password, username } = req.body;
    
    // Validation
    if (!name || !email || !password || !username) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check existing user
    const userExists = await User.findOne({ 
      $or: [{ email: email.toLowerCase() }, { username }]
    });
    
    if (userExists) {
      return res.status(400).json({ message: 'Email or username already exists' });
    }

    // Create user
    const user = new User({
      username,
      email: email.toLowerCase(),
      password,
      name
    });
    await user.save();

    console.log('[SIGNUP] User created:', user._id);
    
    // Generate & send OTP
    const otp = generateOTP();
    await setOTP(user, otp);
    await sendOtpEmail(email, otp);

    console.log('[SIGNUP] OTP sent to:', email);
    
    res.status(201).json({ message: 'User created successfully. Check email for OTP.' });
  } catch (error) {
    console.error('[SIGNUP ERROR]', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ message: 'Internal server error during signup' });
  }
};

// ==================== VERIFY SIGNUP OTP ====================
const verifySignupOtp = async (req, res) => {
  try {
    console.log('[VERIFY SIGNUP] Body:', req.body);
    
    const { email, otp } = req.body;
    
    if (!email || !otp || otp.length !== 6) {
      return res.status(400).json({ message: 'Invalid email or OTP format' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'User already verified' });
    }

    if (user.otp !== otp || user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Verify success - activate account, do NOT auto-login
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    console.log('[VERIFY SIGNUP] Success for:', email);
    
    res.json({
      success: true,
      message: 'Account verified successfully. Please login.'
    });
  } catch (error) {
    console.error('[VERIFY SIGNUP ERROR]', error);
    res.status(500).json({ message: 'Verification failed' });
  }
};

// ==================== LOGIN (Step 1: Validate password + send OTP) ====================
const login = async (req, res) => {
  try {
    console.log('[LOGIN] Body:', req.body);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: 'Please complete signup verification first' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const otp = generateOTP();
    await setOTP(user, otp);
    await sendOtpEmail(email, otp);

    console.log('[LOGIN] OTP sent to:', email);
    
    res.json({ message: 'OTP sent', userId: user._id });
  } catch (error) {
    console.error('[LOGIN ERROR]', error);
    res.status(500).json({ message: 'Login failed' });
  }
};

// ==================== LOGIN OTP SEND (Legacy - email only) ====================
const sendLoginOtp = async (req, res) => {
  try {
    console.log('[LOGIN OTP] Body:', req.body);
    
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: 'Please complete signup verification first' });
    }

    const otp = generateOTP();
    await setOTP(user, otp);
    await sendOtpEmail(email, otp);

    console.log('[LOGIN OTP] Sent to:', email);
    
    res.json({ message: 'Login OTP sent to email', email });
  } catch (error) {
    console.error('[LOGIN OTP ERROR]', error);
    res.status(500).json({ message: 'Failed to send login OTP' });
  }
};

// ==================== VERIFY LOGIN OTP ====================
const verifyLoginOtp = async (req, res) => {
  try {
    console.log('[VERIFY LOGIN] Body:', req.body);
    
    const { email, otp } = req.body;
    
    if (!email || !otp || otp.length !== 6) {
      return res.status(400).json({ message: 'Invalid email or OTP' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: 'Please verify your account first' });
    }

    if (user.otp !== otp || user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Success - clear OTP
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = generateToken(user._id);

    console.log('[VERIFY LOGIN] Success for:', email);
    
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    console.error('[VERIFY LOGIN ERROR]', error);
    res.status(500).json({ message: 'Login verification failed' });
  }
};

// ==================== PROTECTED ROUTES ====================
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp -otpExpires');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('[GET ME ERROR]', error);
    res.status(500).json({ message: 'Failed to get profile' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, '-password -otp -otpExpires');
    res.json(users);
  } catch (error) {
    console.error('[GET USERS ERROR]', error);
    res.status(500).json({ message: 'Failed to get users' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('[DELETE USER ERROR]', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

module.exports = {
  signup,
  verifySignupOtp,
  login,
  sendLoginOtp,
  verifyLoginOtp,
  getMe,
  getAllUsers,
  deleteUser
};
