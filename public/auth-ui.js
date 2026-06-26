(function () {
  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch (error) {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'signin.html';
  }

  function updateAuthButtons() {
    const token = localStorage.getItem('token');
    const user = getCurrentUser();
    const containers = document.querySelectorAll('.auth-buttons, .auth-buttons-mobile');

    containers.forEach((container) => {
      if (token && user) {
        const dashboardLink = user.userType === 'hospital_admin' ? 'admin-dashboard.html' : 'hospital.html';
        container.innerHTML = `
          <button class="btn-signin" data-auth-dashboard>${user.firstName || 'Account'}</button>
          <button class="btn-signup" data-auth-logout>Sign out</button>
        `;
      } else {
        container.innerHTML = `
          <button class="btn-signin" data-auth-signin>Sign in</button>
          <button class="btn-signup" data-auth-signup>Sign up</button>
        `;
      }
    });

    document.querySelectorAll('[data-auth-signin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.href = 'signin.html';
      });
    });

    document.querySelectorAll('[data-auth-signup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.href = 'signup.html';
      });
    });

    document.querySelectorAll('[data-auth-dashboard]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.href = getCurrentUser()?.userType === 'hospital_admin' ? 'admin-dashboard.html' : 'hospital.html';
      });
    });

    document.querySelectorAll('[data-auth-logout]').forEach((btn) => {
      btn.addEventListener('click', logout);
    });
  }

  window.addEventListener('load', updateAuthButtons);
})();
