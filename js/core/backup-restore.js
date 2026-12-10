/* Kurenai OS — js/core/backup-restore.js (lazy, page-data)
   A checkpoint back into the app or out as a file (js/core/backup.js keeps,
   checks and reads them): KOS.backup.restore(id), restoreSafe(id) and
   download(id). Each verifies the stored copy first. */
(function () {
  "use strict";
  /* it may load before backup.js (an eager boot): read B at call time */
  var KOS = window.KOS, B = KOS.backup = KOS.backup || {};
  function load(id) { return B._k.load(id); }
  function chunksOf(id, part) { return B._k.chunksOf(id, part); }

  /* the whole document as a Blob made of the chunks' own text, for a
     restore or a download: never one string */
  function blobOf(r) {
    if (r.rec.v !== 2) return Promise.resolve(new Blob([r.rec.text], { type: "application/json" }));
    var out = [JSON.stringify(r.rec.head || {}).slice(0, -1)], sep = out[0].length > 1 ? "," : "";
    return B.PARTS.reduce(function (p, part) {
      return p.then(function () {
        return chunksOf(r.rec.id, part).then(function (list) {
          if (!list.length) return;
          out.push(sep + JSON.stringify(part) + ":"); sep = ",";
          var obj = list[0].key != null, i = 0, fsep = "";
          if (obj) out.push("{");
          while (i < list.length) {
            var k = list[i].key, isep = "";
            if (obj) { out.push(fsep + JSON.stringify(k) + ":"); fsep = ","; }
            if (!list[i].a) { out.push(list[i++].t); continue; }
            out.push("[");
            while (i < list.length && list[i].key === k && list[i].a) { var t = list[i++].t.slice(1, -1); if (t) { out.push(isep + t); isep = ","; } }
            out.push("]");
          }
          if (obj) out.push("}");
        });
      });
    }, Promise.resolve()).then(function () { out.push("}"); return new Blob(out, { type: "application/json" }); });
  }
  function importBlob(blob) {
    return new Promise(function (res, rej) { KOS.store.importFull(blob, function (err, report) { err ? rej(err) : res(report || {}); }); });
  }
  function fileName(rec) {
    var d = new Date(rec.at), p = function (n) { return ("0" + n).slice(-2); };
    return "kurenai-os-checkpoint-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + ".json";
  }
  function download(id) {
    return load(id).then(function (r) {
      if (!r.ok) throw new Error("This backup did not verify: " + r.reason);
      return blobOf(r).then(function (blob) {
        if (KOS.inkExport && KOS.inkExport.deliver) return KOS.inkExport.deliver(blob, fileName(r.rec));
        var url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = fileName(r.rec); document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      });
    });
  }

  function restore(id) {
    return load(id).then(function (r) {
      if (!r.ok) throw new Error("This backup did not verify, so nothing was restored: " + r.reason);
      return blobOf(r).then(importBlob);
    });
  }

  /* the restore Backup & Restore offers (RC4): the chosen copy is read and
     verified FIRST, then a verified copy of this device as it is now is
     taken (so the restore itself can be undone), then the copy read is
     restored — the new checkpoint's rotation may drop the oldest copy, so
     it is read before it runs */
  function restoreSafe(id) {
    return load(id).then(function (r) {
      if (!r.ok) throw new Error("This copy did not verify, so nothing was restored: " + r.reason);
      return blobOf(r).then(function (blob) {
        return B.checkpoint("before-restore").then(function (cp) {
          if (!cp.ok) throw new Error("Nothing was restored: a copy of this device could not be saved and checked (" + cp.reason + ")");
          return importBlob(blob);
        });
      });
    });
  }

  B.restore = restore;
  B.restoreSafe = restoreSafe;
  B.download = download;
})();
