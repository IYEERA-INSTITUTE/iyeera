/* IYEERA push config. VAPID public key is safe in client code. No secrets here. */
window.IYEERA_PUSH = {
  workerUrl: 'https://iyeera-push.iyeerainstitutebackend.workers.dev',
  vapidKey: 'BF08AAiVWu6pI2N2XUBa0tNdsvrr7lxLw_SNJcky3j1u7gWD-BNbSk4z3ROdnuXyl8lu-AXXYi6rNceK6wvf1qg',
  testOnly: true // true = only Admin device joins iyeera-test; Developer gets hidden copy.
                 // Set false only after closed-app test passes on Boss phone.
};
