# Contributing to MzansiWorkfinder

Thank you for your interest in contributing to MzansiWorkfinder! 🇿🇦

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:

- Clear description of the bug
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)
- Your environment (OS, Node version, etc.)

### Suggesting Features

Feature suggestions are welcome! Please create an issue with:

- Clear description of the feature
- Use case and benefits
- Proposed implementation (optional)

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   - Ensure the backend starts without errors
   - Verify the frontend works correctly
   - Test WhatsApp integration if applicable

5. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Open a Pull Request**
   - Provide a clear description
   - Reference any related issues
   - Wait for review

## Development Guidelines

### Code Style

- Use meaningful variable and function names
- Follow existing patterns in the codebase
- Add comments for complex logic
- Keep functions small and focused

### Backend (Node.js/Express)

- Use async/await for asynchronous operations
- Handle errors properly with try/catch
- Log important events using the logger
- Validate input data with Joi

### Frontend (React)

- Use functional components with hooks
- Keep components focused on single responsibility
- Use meaningful component and prop names
- Add CSS modules for component styles

### Git Commit Messages

Use clear, descriptive commit messages:

- ✅ Good: "Add user search functionality to admin dashboard"
- ❌ Bad: "update stuff"

### Testing

While we don't have automated tests yet, please:

- Test your changes manually
- Verify both happy path and error cases
- Check console for errors
- Test on different screen sizes (for frontend)

## Areas for Contribution

### High Priority

- [ ] Add automated tests (Jest, React Testing Library)
- [ ] Improve error handling
- [ ] Add user authentication for admin dashboard
- [ ] Optimize scraper performance
- [ ] Add more job sources

### Medium Priority

- [ ] Add job alerts via email
- [ ] Improve AI recommendations
- [ ] Add job application tracking
- [ ] Create mobile app (React Native)
- [ ] Add analytics and reporting

### Low Priority

- [ ] Add dark mode
- [ ] Internationalization (i18n)
- [ ] Add more customization options
- [ ] Improve documentation

## Need Help?

If you need help with:

- Setting up the development environment
- Understanding the codebase
- Implementing a feature
- Fixing a bug

Feel free to:

- Open an issue
- Ask in discussions
- Reach out to maintainers

## Code of Conduct

Please be respectful and professional in all interactions. We're building this together for the benefit of South African job seekers!

## Recognition

Contributors will be recognized in the README and release notes.

Thank you for contributing to MzansiWorkfinder! 🙏
