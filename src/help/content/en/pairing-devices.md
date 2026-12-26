# Pairing two devices

Pair two devices to sync directly over your local network, with **no account and
no server**. Use the camera, a photo or copied code text to complete the exchange.

## At a glance

- Keep both devices on the **same Wi-Fi or wired network**.
- Open Writer on both devices and keep both screens awake while they sync.
- One device shows a code. The other reads it and shows a reply.
- Compare the six digits on both screens before you confirm.
- Pair every device directly with the other devices you want it to sync with.

## Using an iPhone and a Mac

On your iPhone, open Writer in Safari over HTTPS. Use the same Safari
profile each time. In the Mac app and Safari, open **Settings → Device sync**
and choose **Pair another device**. If the Mac is missing **Device sync**,
use the standard Mac build. The offline-only build leaves pairing out.
Once Writer has loaded on both devices, you can sync over local Wi-Fi
without internet access.

Allow local network access if asked. Start by showing the Mac code and
scanning it with the camera inside Writer on the iPhone. The phone then shows
a reply for the Mac to read. You can scan the reply or paste it on the Mac.
If only the Mac camera is available, show the first code on the iPhone.
Scan it inside Writer on the Mac and paste the Mac’s reply on the phone.

### Return the reply without a Mac camera

If you already use Apple’s Universal Clipboard on these devices, you can copy
the reply on your iPhone and paste it directly on your Mac.

1. On the iPhone, reveal the reply and select **Copy reply**. This copies all
   the symbols together, even if the screen shows only one at a time.
2. On the Mac, select **Scan or paste the reply**.
3. Paste into **Or paste the code text** and select **Use this code**.
4. On the iPhone, select **Continue to the six digits**.
5. Compare the digits on both screens. Confirm on each only if they match.

Writer only writes to the clipboard when you choose **Copy reply**. Your
system may share clipboard contents with other devices. Use this option only
with a private clipboard you trust. If copying is blocked, select the text
below the code and copy each symbol separately, or scan the reply.

## Pair your devices

1. On both devices, open **Settings → Device sync**.
2. Select **Pair another device** on both.
3. On the first device, select **Show a code to start pairing**.
4. On the second device, select **Scan the code on your other device**.
5. When the scanner is ready, use the camera, upload a photo or paste the code text.
6. On the second device, select **Reveal the code for your other device**.
7. On the first device, select **Scan or paste the reply**, then read
   the reply code.
8. On the second device, select **Continue to the six digits**.
9. Compare the six digits shown on both devices.
10. If they match, select **The codes match** on both devices.

The countdown shows how long you have to compare the codes. The five minutes
start when Writer prepares the first code. Scanning it or showing the reply
again does not restart the clock.

After you confirm, you can still see the digits while the other device
waits for confirmation. Both devices must finish before the code expires.
Keep both screens open until **Devices paired** appears on each. Writer
checks that the two devices can read the same encrypted writing before saving
the pairing. If Writer says the devices could not confirm the same encryption
key, close the dialog on both devices. Each device keeps its own writing.
Back up each one before changing encryption settings.

If you scan your own code, you can scan the other device’s code straight away.

If you select **Continue to the six digits** too soon, select **Show the code again**.

## Check the six digits

Matching digits tell you both devices have the same pairing details. The
network connection can still fail. Wait for **Devices paired** on both screens.

- If the digits match, confirm on both devices.
- If they differ, close the pairing window on both devices and start again.

Do not continue when the digits differ.

## Read a pairing code

Choose whichever method is easiest:

- **Camera** — select **Use the camera**, then hold the code inside the frame.
- **Photo** — take a clear, straight-on photo and upload it.
- **Text** — copy the text below the code and paste it on the other device.

Writer requests camera permission only when you select **Use the camera**. If
you decline, you can still upload a photo or paste the text.

Some pairing codes use several symbols. Use **Next** and **Previous** on the
device showing the code. The other device tells you which symbol to scan next.

## After pairing

**Devices paired** means the devices trust each other. **Connected** means
there is a live link. **Syncing…** appears while Writer exchanges its list of
changes or applies incoming writing. Check the draft on the other device
before you close Writer, especially after a large import.

Keep the Mac app and the paired Safari tab open. You can write in another tab of
the same browser profile and those changes will also sync. Changes made while
a device is away catch up the next time the devices connect.

Writer checks your spaces in batches, including spaces you deleted. Each device
sends the changes the other one needs as it works through your history.
Large imports and images may take longer to arrive. Keep both devices connected
while they transfer. You can keep writing while earlier images catch up.
If you moved an image between spaces while offline, look for it in the new
space once both devices have caught up.

### If both devices edited the same document

Writer chooses one whole draft when the devices sync. If a different version
replaces your local edits, open the document inspector and choose **History**
→ **full version history**. Look for a **pre-sync** version and compare it
with your current draft before restoring anything. Let the changes arrive
on the other device before switching screens.

## Reconnect

Quitting the Mac app or reloading or closing the paired tab ends the connection. If a device disconnects,
select **Dismiss** to close the notice and keep writing, or **Open device sync**
to see which device disconnected. You can check its status later in Settings.

To connect again:

1. Open Writer on both devices.
2. Go to **Settings → Device sync**.
3. On each screen, select **Reconnect** beside the other device.
4. Complete the code exchange on both screens.

Reconnecting uses the existing trusted-device record and resumes from the
changes each device still needs. If you chose the wrong device, cancel and
choose the matching one. If you removed it or reset its library, use
**Pair another device** instead.

If you have three or more devices, pair every required pair. A paired device
does not relay changes to another device on your behalf.

## Remove or pair a device again

Select **Remove** beside a device in any Writer tab in the same browser profile.
Writer disconnects it across all those tabs and stops exchanging writing and
images with it. Writing already stored on that device remains there.

To trust the same device again, pair it normally and confirm the six digits on
both screens. If Writer says that a previously paired device has proved a
different identity, stop and remove it from the list. Do not continue pairing.

## Sync history

**Settings → Device sync → Keep sync history for** controls how long Writer
keeps recent changes for a device that is away. The default is 30 days.

A device returning after that period receives the current state instead of
replaying the full history. Writer keeps deletions until every paired device has
confirmed them. Remove a device you no longer use so it does not keep old
deletions waiting.

## Troubleshooting

### This device couldn’t prepare a code

If the scanner appears, show the code on the other device and read it here.
On an iPhone, choose **Use the camera** in Writer. If you need this device to
show the first code, check local network access and select **Try again**.

### The camera cannot read the code

- Move closer until the code fills most of the frame.
- Hold both devices steady and avoid glare.
- Upload a clearer photo or paste the code text instead.
- Use Writer's scanner. A phone's camera app may ignore the code because it
  contains pairing data rather than a web address.

### Camera access was declined

Upload a photo or paste the code text. To use the camera, allow camera access in
your browser's site settings and try again.

### No camera is available

Upload a photo or paste the code text. On some networks Safari can read the
codes this way but cannot open a connection. If either device has a camera,
try again with that device scanning the first code inside Writer.

### The code has expired

Choose **Try again** on both devices. If one still shows the old code, close
that window and reopen pairing there. Exchange fresh codes and compare the
new digits. You can leave a previously paired device on the list.

### The code belongs to another attempt

Close any older pairing windows on both devices, then start a new pairing.

### This is the device's own code

Read the code shown on the other device.

### Writer cannot connect or the connection was interrupted

The connection can still close after you confirm the digits. If Writer
reports an interruption while saving the pairing, start again on both devices.

- Check local network access for Safari and the Mac app. Some guest Wi-Fi
  networks prevent devices from reaching each other.
- Keep Writer in the foreground on the iPhone. If the phone locked or the Mac
  went to sleep, unlock both and check **Device sync**.
- Choose **Try again** or close and reopen pairing on both devices. Exchange
  fresh codes. In Safari, try **Use the camera** on the device reading the
  first code if exchanging text alone could not open a connection.

### The pairing code is too large

Disconnect unused VPNs or virtual network adapters, then try again.

## Privacy and security

The pairing code contains the connection and identity information needed for
the devices to find and verify each other. Your passphrase, recovery code and
content-protection keys remain separate from the code.

Writer accepts synced changes only from devices you have paired and not removed.

## Related

- [Cloud sync](cloud-sync) — encrypted account-based sync across wider networks.
- [Your data](your-data) — local storage, backups and exports.
- [Working in multiple tabs](working-in-multiple-tabs) — live editing within one browser.
