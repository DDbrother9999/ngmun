const CONFIG = {
  SPREADSHEET_ID: '11qDRNLPp9vezCMcbW_IecfDjrzTgP_hr3rHzUEhifBU',
  SIGNUPS: {
    name: 'pre-registration emails',
    headers: ['Timestamp', 'Email', 'Conference'],
  },
  REGISTRATIONS: {
    name: 'registrations',
    headers: [
      'Registration ID',
      'Created At',
      'School',
      'Street Address',
      'City',
      'State',
      'ZIP Code',
      'Advisor First Name',
      'Advisor Last Name',
      'Advisor Pronouns',
      'Advisor Email',
      'Advisor Phone',
      'Delegates',
      'Notes',
      'Paid',
    ],
  },
  DELEGATES: {
    name: 'delegates',
    headers: [
      'Delegate ID',
      'Registration ID',
      'School',
      'First Name',
      'Last Name',
      'Pronouns',
      'Grade',
      '1st Choice',
      '2nd Choice',
      'Experience',
      'Dietary',
      'Dietary Notes',
      'Committee',
      'Position',
    ],
  },
  DELEGATE_LOG: {
    name: 'delegate log',
    headers: [
      'Timestamp',
      'Action',
      'Delegate ID',
      'Registration ID',
      'School',
      'First Name',
      'Last Name',
      'Pronouns',
      'Grade',
      '1st Choice',
      '2nd Choice',
      'Experience',
      'Dietary',
      'Dietary Notes',
      'Committee',
      'Position',
      'Changed Fields',
      'Changed By',
    ],
  },
  MAX_DELEGATES: 100,
  ID_ALPHABET: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  CODE_LENGTH: 5,
};

const DELEGATE_FIELDS = [
  ['firstName', 'First Name'],
  ['lastName', 'Last Name'],
  ['pronouns', 'Pronouns'],
  ['grade', 'Grade'],
  ['pref1', '1st Choice'],
  ['pref2', '2nd Choice'],
  ['experience', 'Experience'],
  ['dietary', 'Dietary'],
  ['dietaryNotes', 'Dietary Notes'],
];

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (error) {
    return jsonResponse({ success: false, error: 'Invalid request body' });
  }

  try {
    if (data.formType === 'email_signup') {
      return jsonResponse(handleEmailSignup(data));
    }

    requireSecret(data.secret);
    switch (data.action) {
      case 'reserve':
        return jsonResponse(reserve(data));
      case 'listReservations':
        return jsonResponse(listReservations(data));
      case 'updateDelegates':
        return jsonResponse(updateDelegates(data));
      default:
        return jsonResponse({ success: false, error: 'Unknown action' });
    }
  } catch (error) {
    console.error('Request failed (' + (data.action || data.formType) + '):', error);
    return jsonResponse({ success: false, error: String((error && error.message) || error) });
  }
}

function doGet() {
  return jsonResponse({ status: 'active', message: 'NGMUN registration script is running' });
}

function jsonResponse(payload) {
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.setContent(JSON.stringify(payload));
  return output;
}

function requireSecret(provided) {
  const expected = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  if (!expected) {
    throw new Error('SHARED_SECRET script property is not set');
  }
  if (typeof provided !== 'string' || provided !== expected) {
    throw new Error('Unauthorized');
  }
}

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

const cache = { book: null, sheets: {}, headers: new Map(), ready: {} };

function spreadsheet() {
  if (!cache.book) cache.book = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  return cache.book;
}

function findSheet(spec) {
  const key = spec.name.toLowerCase();
  if (!(key in cache.sheets)) {
    const book = spreadsheet();
    cache.sheets[key] =
      book.getSheetByName(spec.name) ||
      book.getSheets().find(function (sheet) {
        return sheet.getName().toLowerCase() === key;
      }) ||
      null;
  }
  return cache.sheets[key];
}

function getSheet(spec) {
  const key = spec.name.toLowerCase();
  let sheet = findSheet(spec);
  if (cache.ready[key]) return sheet;
  if (!sheet) {
    sheet = spreadsheet().insertSheet(spec.name);
    cache.sheets[key] = sheet;
  }
  cache.ready[key] = true;

  const width = sheet.getLastColumn();
  if (!width) {
    sheet.appendRow(spec.headers);
    sheet.setFrozenRows(1);
    cache.headers.set(sheet, spec.headers.slice());
    return sheet;
  }

  const existing = readHeaders(sheet, width);
  const missing = spec.headers.filter(function (header) {
    return existing.indexOf(header) === -1;
  });
  if (missing.length) {
    sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]);
    cache.headers.set(sheet, existing.concat(missing));
  }
  return sheet;
}

function readHeaders(sheet, width) {
  if (!cache.headers.has(sheet)) {
    cache.headers.set(
      sheet,
      sheet
        .getRange(1, 1, 1, width || sheet.getLastColumn())
        .getValues()[0]
        .map(function (header) {
          return String(header).trim();
        })
    );
  }
  return cache.headers.get(sheet);
}

function readRecords(sheet) {
  if (!sheet) {
    return [];
  }
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    return [];
  }
  const headers = values[0].map(function (header) {
    return String(header).trim();
  });
  return values.slice(1).map(function (row, index) {
    const record = { _row: index + 2 };
    headers.forEach(function (header, column) {
      if (header) record[header] = row[column];
    });
    return record;
  });
}

function appendRecord(sheet, record) {
  sheet.appendRow(
    readHeaders(sheet).map(function (header) {
      return Object.prototype.hasOwnProperty.call(record, header) ? record[header] : '';
    })
  );
}

function appendRecords(sheet, records, lastRow) {
  if (!records.length) return;
  const headers = readHeaders(sheet);
  const rows = records.map(function (record) {
    return headers.map(function (header) {
      return Object.prototype.hasOwnProperty.call(record, header) ? record[header] : '';
    });
  });
  const after = lastRow === undefined ? sheet.getLastRow() : lastRow;
  sheet.getRange(after + 1, 1, rows.length, headers.length).setValues(rows);
}

function loggedNumbers(logSheet, regId) {
  const lastRow = logSheet.getLastRow();
  if (lastRow < 2) return [];
  const headers = readHeaders(logSheet);
  const idColumn = headers.indexOf('Delegate ID');
  const regColumn = headers.indexOf('Registration ID');
  const first = Math.min(idColumn, regColumn);
  return logSheet
    .getRange(2, first + 1, lastRow - 1, Math.abs(idColumn - regColumn) + 1)
    .getValues()
    .filter(function (row) {
      return cellText(row[regColumn - first]) === regId;
    })
    .map(function (row) {
      return delegateNumber(row[idColumn - first]);
    });
}

function writeDelegateFields(sheet, changes) {
  const headers = readHeaders(sheet);
  const columns = DELEGATE_FIELDS.map(function (field) {
    return { key: field[0], column: headers.indexOf(field[1]) + 1 };
  })
    .filter(function (entry) {
      return entry.column > 0;
    })
    .sort(function (a, b) {
      return a.column - b.column;
    });
  const columnRuns = runs(columns, function (entry) {
    return entry.column;
  });
  const rowRuns = runs(
    changes.slice().sort(function (a, b) {
      return a.row - b.row;
    }),
    function (change) {
      return change.row;
    }
  );
  rowRuns.forEach(function (rows) {
    columnRuns.forEach(function (cols) {
      sheet.getRange(rows[0].row, cols[0].column, rows.length, cols.length).setValues(
        rows.map(function (change) {
          return cols.map(function (entry) {
            return asText(change.delegate[entry.key]);
          });
        })
      );
    });
  });
}

function runs(items, position) {
  const result = [];
  items.forEach(function (item) {
    const last = result[result.length - 1];
    if (last && position(last[last.length - 1]) === position(item) - 1) last.push(item);
    else result.push([item]);
  });
  return result;
}

function asText(value) {
  return "'" + String(value);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeSchool(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function randomCode() {
  let code = '';
  for (let i = 0; i < CONFIG.CODE_LENGTH; i++) {
    code += CONFIG.ID_ALPHABET.charAt(Math.floor(Math.random() * CONFIG.ID_ALPHABET.length));
  }
  return code;
}

function uniqueCode(taken) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const code = randomCode();
    if (!taken.has(code)) {
      taken.add(code);
      return code;
    }
  }
  throw new Error('Could not generate a unique ID');
}

const DELEGATE_NUMBERS = Array.from({ length: 100 }, function (_, n) {
  return (n < 10 ? '0' : '') + n;
});

function delegateNumber(id) {
  return cellText(id).split('-').pop();
}

function delegateIdMaker(regId, rowIds, liveIds, logged) {
  const schoolCode = regId.split('-').pop();
  const used = new Set(rowIds.map(delegateNumber).concat(logged));
  const inUse = new Set(liveIds.map(delegateNumber));
  return function () {
    return schoolCode + '-' + nextDelegateNumber(used, inUse);
  };
}

function nextDelegateNumber(used, inUse) {
  const number =
    DELEGATE_NUMBERS.find(function (n) {
      return !used.has(n);
    }) ||
    DELEGATE_NUMBERS.find(function (n) {
      return !inUse.has(n);
    });
  if (!number) {
    throw new Error('No delegate numbers left');
  }
  used.add(number);
  inUse.add(number);
  return number;
}

function toIso(value) {
  return value instanceof Date ? value.toISOString() : String(value || '');
}

function cellText(value) {
  return String(value == null ? '' : value).trim();
}

function pronounsText(choice, other) {
  const pronouns = cellText(choice);
  const typed = cellText(other);
  return pronouns === 'Other' && typed ? typed : pronouns;
}

function splitName(name) {
  const parts = cellText(name).split(/\s+/).filter(Boolean);
  const last = parts.length > 1 ? parts.pop() : '';
  return { first: parts.join(' '), last: last };
}

function fullName(first, last) {
  return [first, last].filter(Boolean).join(' ');
}

function usesOldName(record) {
  return !cellText(record['First Name']) && !cellText(record['Last Name']) && !!cellText(record['Name']);
}

function cleanDelegate(delegate) {
  const clean = {};
  DELEGATE_FIELDS.forEach(function (field) {
    clean[field[0]] = cellText(delegate && delegate[field[0]]);
  });
  if (delegate && delegate.firstName === undefined && delegate.lastName === undefined) {
    const name = splitName(delegate.name);
    clean.firstName = name.first;
    clean.lastName = name.last;
  }
  clean.pronouns = pronounsText(clean.pronouns, delegate && delegate.pronounsOther);
  return clean;
}

function delegateFromRecord(record) {
  const delegate = {};
  DELEGATE_FIELDS.forEach(function (field) {
    delegate[field[0]] = cellText(record[field[1]]);
  });
  if (usesOldName(record)) {
    const name = splitName(record['Name']);
    delegate.firstName = name.first;
    delegate.lastName = name.last;
  }
  return delegate;
}

function delegateWithId(record) {
  const delegate = delegateFromRecord(record);
  delegate.id = cellText(record['Delegate ID']);
  return delegate;
}

function listing(delegate, record) {
  return Object.assign({}, delegate, {
    name: fullName(delegate.firstName, delegate.lastName),
    committee: record ? cellText(record['Committee']) : '',
    position: record ? cellText(record['Position']) : '',
  });
}

function listedDelegate(record) {
  return listing(delegateWithId(record), record);
}

function fingerprint(delegates) {
  const text = delegates
    .map(function (delegate) {
      return [delegate.id]
        .concat(
          DELEGATE_FIELDS.map(function (field) {
            return delegate[field[0]];
          })
        )
        .join('\u001f');
    })
    .join('\u001e');
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return delegates.length + '-' + hash.toString(16);
}

function delegateRecord(id, regId, school, delegate) {
  const record = {
    'Delegate ID': asText(id),
    'Registration ID': asText(regId),
    School: asText(school),
  };
  DELEGATE_FIELDS.forEach(function (field) {
    record[field[1]] = asText(delegate[field[0]]);
  });
  return record;
}

function logRecord(timestamp, action, id, regId, school, delegate, changedFields, changedBy, assigned) {
  const record = delegateRecord(id, regId, school, delegate);
  if (assigned) {
    record['Committee'] = asText(cellText(assigned['Committee']));
    record['Position'] = asText(cellText(assigned['Position']));
  }
  record['Timestamp'] = timestamp;
  record['Action'] = action;
  record['Changed Fields'] = changedFields.join(', ');
  record['Changed By'] = asText(changedBy);
  return record;
}

function handleEmailSignup(data) {
  const email = normalizeEmail(data.email);
  if (!isValidEmail(email)) {
    return { success: false, error: 'Invalid email address' };
  }

  return withLock(function () {
    const sheet = getSheet(CONFIG.SIGNUPS);
    const duplicate = readRecords(sheet).some(function (record) {
      return normalizeEmail(record['Email']) === email;
    });
    if (duplicate) {
      return { success: true, duplicate: true, message: 'Already on the list' };
    }

    appendRecord(sheet, {
      Timestamp: new Date().toISOString(),
      Email: asText(email),
      Conference: asText(data.conference || ''),
    });
    return { success: true, message: 'Signed up' };
  });
}

function reserve(data) {
  const input = data.reservation || {};
  const delegates = (Array.isArray(input.delegates) ? input.delegates : []).map(cleanDelegate);
  const oldAdvisorName = splitName(input.advisorName);
  const reservation = {
    school: String(input.school || '').trim(),
    schoolStreet: String(input.schoolStreet || '').trim(),
    schoolCity: String(input.schoolCity || '').trim(),
    schoolState: String(input.schoolState || '').trim(),
    schoolZip: String(input.schoolZip || '').trim(),
    advisorFirstName: String(input.advisorFirstName || oldAdvisorName.first).trim(),
    advisorLastName: String(input.advisorLastName || oldAdvisorName.last).trim(),
    advisorPronouns: pronounsText(input.advisorPronouns, input.advisorPronounsOther),
    advisorEmail: normalizeEmail(input.advisorEmail),
    advisorPhone: String(input.advisorPhone || '').trim(),
    seats: delegates.length,
  };

  if (
    !reservation.school ||
    !reservation.advisorFirstName ||
    !isValidEmail(reservation.advisorEmail) ||
    !reservation.advisorPhone ||
    reservation.seats < 1 ||
    reservation.seats > CONFIG.MAX_DELEGATES
  ) {
    throw new Error('Invalid reservation');
  }

  const regId = withLock(function () {
    const sheet = getSheet(CONFIG.REGISTRATIONS);
    const records = readRecords(sheet);
    const duplicate = records.some(function (record) {
      return (
        normalizeEmail(record['Advisor Email']) === reservation.advisorEmail &&
        normalizeSchool(record['School']) === normalizeSchool(reservation.school)
      );
    });
    if (duplicate) {
      return null;
    }

    const logSheet = getSheet(CONFIG.DELEGATE_LOG);
    const delegateSheet = getSheet(CONFIG.DELEGATES);
    const logEnd = logSheet.getLastRow();
    const delegateEnd = delegateSheet.getLastRow();
    const takenSchoolCodes = new Set(
      records.map(function (record) {
        return String(record['Registration ID']).split('-').pop();
      })
    );
    const schoolCode = uniqueCode(takenSchoolCodes);
    const id = String(data.idPrefix || 'NGMUN') + '-' + schoolCode;
    const now = new Date();
    const row = {
      'Registration ID': asText(id),
      'Created At': now,
      School: asText(reservation.school),
      'Street Address': asText(reservation.schoolStreet),
      City: asText(reservation.schoolCity),
      State: asText(reservation.schoolState),
      'ZIP Code': asText(reservation.schoolZip),
      'Advisor First Name': asText(reservation.advisorFirstName),
      'Advisor Last Name': asText(reservation.advisorLastName),
      'Advisor Pronouns': asText(reservation.advisorPronouns),
      'Advisor Email': asText(reservation.advisorEmail),
      'Advisor Phone': asText(reservation.advisorPhone),
      Delegates: reservation.seats,
    };
    if (!reservation.schoolCity && input.schoolLocation) {
      row['City and State'] = asText(cellText(input.schoolLocation));
    }
    const nextId = delegateIdMaker(id, [], [], []);
    const delegateIds = delegates.map(function () {
      return nextId();
    });
    appendRecords(sheet, [row], records.length + 1);
    appendRecords(
      logSheet,
      delegates.map(function (delegate, index) {
        return logRecord(now, 'ADD', delegateIds[index], id, reservation.school, delegate, [], reservation.advisorEmail, null);
      }),
      logEnd
    );
    appendRecords(
      delegateSheet,
      delegates.map(function (delegate, index) {
        return delegateRecord(delegateIds[index], id, reservation.school, delegate);
      }),
      delegateEnd
    );
    return id;
  });

  if (!regId) {
    return { success: true, status: 'existing' };
  }

  return { success: true, status: 'created', regId: regId };
}

function schoolAddress(record) {
  const region = [cellText(record['State']), cellText(record['ZIP Code'])].filter(Boolean).join(' ');
  const address = [cellText(record['Street Address']), cellText(record['City']), region]
    .filter(Boolean)
    .join(', ');
  return address || cellText(record['City and State']);
}

function listReservations(data) {
  const email = normalizeEmail(data.email);
  if (!isValidEmail(email)) {
    throw new Error('Invalid email address');
  }

  const records = readRecords(findSheet(CONFIG.REGISTRATIONS)).filter(function (record) {
    return normalizeEmail(record['Advisor Email']) === email;
  });
  if (!records.length) {
    return { success: true, reservations: [] };
  }

  const regIds = records.map(function (record) {
    return cellText(record['Registration ID']);
  });
  let delegateRecords = readRecords(findSheet(CONFIG.DELEGATES));
  if (rowsNeedingIds(delegateRecords, regIds).length) {
    delegateRecords = repairDelegateIds(records);
  }

  const delegatesById = {};
  delegateRecords.forEach(function (record) {
    const regId = cellText(record['Registration ID']);
    (delegatesById[regId] = delegatesById[regId] || []).push(listedDelegate(record));
  });

  const reservations = records.map(function (record) {
    const regId = cellText(record['Registration ID']);
    const delegates = delegatesById[regId] || [];
    return {
      regId: regId,
      createdAt: toIso(record['Created At']),
      school: String(record['School']),
      schoolAddress: schoolAddress(record),
      advisorName:
        fullName(cellText(record['Advisor First Name']), cellText(record['Advisor Last Name'])) ||
        cellText(record['Advisor Name']),
      advisorPronouns: cellText(record['Advisor Pronouns']),
      advisorEmail: email,
      advisorPhone: String(record['Advisor Phone']),
      seats: Number(record['Delegates']) || 0,
      delegates: delegates,
      version: fingerprint(delegates),
    };
  });

  return { success: true, reservations: reservations };
}

function rowsNeedingIds(records, regIds) {
  const seen = new Set();
  return records.filter(function (record) {
    const regId = cellText(record['Registration ID']);
    if (regIds.indexOf(regId) === -1) return false;
    const id = cellText(record['Delegate ID']);
    if (!id || seen.has(regId + '|' + id)) return true;
    seen.add(regId + '|' + id);
    return false;
  });
}

function delegateIdOf(record) {
  return record['Delegate ID'];
}

function repairDelegateIds(registrations) {
  return withLock(function () {
    const sheet = getSheet(CONFIG.DELEGATES);
    const records = readRecords(sheet);
    const schools = {};
    registrations.forEach(function (registration) {
      schools[cellText(registration['Registration ID'])] = cellText(registration['School']);
    });
    const broken = rowsNeedingIds(records, Object.keys(schools));
    if (!broken.length) return records;

    const logSheet = getSheet(CONFIG.DELEGATE_LOG);
    const column = readHeaders(sheet).indexOf('Delegate ID') + 1;
    const brokenRows = new Set(broken);
    const makers = {};
    const now = new Date();
    const log = broken.map(function (record) {
      const regId = cellText(record['Registration ID']);
      if (!makers[regId]) {
        const rows = records.filter(function (other) {
          return cellText(other['Registration ID']) === regId;
        });
        makers[regId] = delegateIdMaker(
          regId,
          rows.map(delegateIdOf),
          rows
            .filter(function (other) {
              return !brokenRows.has(other);
            })
            .map(delegateIdOf),
          loggedNumbers(logSheet, regId)
        );
      }
      record['Delegate ID'] = makers[regId]();
      return logRecord(now, 'ADD', record['Delegate ID'], regId, schools[regId], delegateFromRecord(record), [], 'sheet edit', record);
    });
    broken.forEach(function (record) {
      sheet.getRange(record._row, column).setValue(asText(record['Delegate ID']));
    });
    appendRecords(logSheet, log);
    return records;
  });
}

function updateDelegates(data) {
  const input = data.update || {};
  const regId = cellText(input.regId);
  const version = cellText(input.version);
  const email = normalizeEmail(input.advisorEmail);
  const submitted = (Array.isArray(input.delegates) ? input.delegates : []).map(function (delegate) {
    const clean = cleanDelegate(delegate);
    clean.id = cellText(delegate && delegate.id);
    return clean;
  });
  if (
    !regId ||
    !isValidEmail(email) ||
    submitted.length < 1 ||
    submitted.length > CONFIG.MAX_DELEGATES
  ) {
    throw new Error('Invalid update');
  }

  return withLock(function () {
    const regSheet = getSheet(CONFIG.REGISTRATIONS);
    const registration = readRecords(regSheet).find(function (record) {
      return (
        cellText(record['Registration ID']) === regId &&
        normalizeEmail(record['Advisor Email']) === email
      );
    });
    if (!registration) {
      return { success: true, status: 'not_found' };
    }

    const sameRegistration = function (record) {
      return cellText(record['Registration ID']) === regId;
    };
    const delegateSheet = getSheet(CONFIG.DELEGATES);
    const delegateRecords = readRecords(delegateSheet);
    const current = delegateRecords.filter(sameRegistration);
    if (fingerprint(current.map(delegateWithId)) !== version) {
      return { success: true, status: 'stale' };
    }
    const currentById = {};
    current.forEach(function (record) {
      currentById[cellText(record['Delegate ID'])] = record;
    });

    const kept = {};
    const stale = submitted.some(function (delegate) {
      if (!delegate.id) return false;
      if (!currentById[delegate.id] || kept[delegate.id]) return true;
      kept[delegate.id] = delegate;
      return false;
    });
    if (stale) {
      return { success: true, status: 'stale' };
    }

    const nextId = submitted.some(function (delegate) {
      return !delegate.id;
    })
      ? delegateIdMaker(
          regId,
          current.map(delegateIdOf),
          Object.keys(kept),
          loggedNumbers(getSheet(CONFIG.DELEGATE_LOG), regId)
        )
      : null;

    const now = new Date();
    const school = cellText(registration['School']);
    const log = [];
    const added = [];
    const modified = [];

    submitted.forEach(function (delegate) {
      if (!delegate.id) {
        delegate.id = nextId();
        added.push(delegate);
        log.push(logRecord(now, 'ADD', delegate.id, regId, school, delegate, [], email, null));
        return;
      }
      const record = currentById[delegate.id];
      const before = delegateFromRecord(record);
      const changed = DELEGATE_FIELDS.filter(function (field) {
        return before[field[0]] !== delegate[field[0]];
      });
      if (!changed.length) return;
      modified.push({ row: record._row, delegate: delegate, clearOldName: usesOldName(record) });
      log.push(
        logRecord(now, 'MODIFY', delegate.id, regId, school, delegate, changed.map(function (field) {
          return field[1];
        }), email, record)
      );
    });

    const removed = current.filter(function (record) {
      return !kept[cellText(record['Delegate ID'])];
    });
    removed.forEach(function (record) {
      log.push(
        logRecord(now, 'REMOVE', cellText(record['Delegate ID']), regId, school, delegateFromRecord(record), [], email, record)
      );
    });

    const delegates = current
      .filter(function (record) {
        return kept[cellText(record['Delegate ID'])];
      })
      .map(function (record) {
        return listing(kept[cellText(record['Delegate ID'])], record);
      })
      .concat(
        added.map(function (delegate) {
          return listing(delegate, null);
        })
      );
    const result = {
      success: true,
      status: 'updated',
      added: added.length,
      modified: modified.length,
      removed: removed.length,
      delegates: delegates,
      version: fingerprint(delegates),
    };
    if (!log.length) {
      return result;
    }

    appendRecords(getSheet(CONFIG.DELEGATE_LOG), log);
    writeDelegateFields(delegateSheet, modified);
    if (
      modified.some(function (change) {
        return change.clearOldName;
      })
    ) {
      const nameColumn = readHeaders(delegateSheet).indexOf('Name') + 1;
      modified.forEach(function (change) {
        if (change.clearOldName && nameColumn) {
          delegateSheet.getRange(change.row, nameColumn).setValue('');
        }
      });
    }
    appendRecords(
      delegateSheet,
      added.map(function (delegate) {
        return delegateRecord(delegate.id, regId, school, delegate);
      }),
      delegateRecords.length + 1
    );
    runs(
      removed.map(function (record) {
        return record._row;
      }),
      function (row) {
        return row;
      }
    )
      .reverse()
      .forEach(function (rows) {
        delegateSheet.deleteRows(rows[0], rows.length);
      });

    regSheet
      .getRange(registration._row, readHeaders(regSheet).indexOf('Delegates') + 1)
      .setValue(submitted.length);

    return result;
  });
}
