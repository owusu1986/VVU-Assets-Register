
/* 
  Name this file Code.gs in your Google Apps Script Editor.
*/

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('VVU Asset Register')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * DATABASE HANDLER
 * Uses a Sheet named "VVU_DB" to store JSON blobs for data persistence.
 */
function getOrCreateDbSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("VVU_DB");
  if (!sheet) {
    sheet = ss.insertSheet("VVU_DB");
    sheet.appendRow(["Key", "Data"]); // Header
    sheet.setFrozenRows(1);
    sheet.getRange("A:B").setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  }
  return sheet;
}

/**
 * API: Load all data keys from the sheet
 */
function api_loadAllData() {
  try {
    var sheet = getOrCreateDbSheet();
    var data = sheet.getDataRange().getValues();
    var result = {};
    
    // Skip header, map Key -> Data
    for (var i = 1; i < data.length; i++) {
      var key = data[i][0];
      var json = data[i][1];
      if (key && json) {
        try {
          result[key] = JSON.parse(json);
        } catch (e) {
          console.error("Error parsing JSON for key: " + key);
        }
      }
    }
    return result;
  } catch (e) {
    throw new Error("Failed to load data: " + e.toString());
  }
}

/**
 * API: Save a specific data key
 */
function api_saveData(key, jsonData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // Wait up to 10 seconds for concurrent access
    var sheet = getOrCreateDbSheet();
    var textData = JSON.stringify(jsonData);
    
    // Find if key exists
    var data = sheet.getDataRange().getValues();
    var rowIndex = -1;
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === key) {
        rowIndex = i + 1; // 1-based index
        break;
      }
    }
    
    if (rowIndex > -1) {
      // Update existing
      sheet.getRange(rowIndex, 2).setValue(textData);
    } else {
      // Create new
      sheet.appendRow([key, textData]);
    }
    return true;
  } catch (e) {
    throw new Error("Failed to save data: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

/**
 * API: Proxy for Gemini AI
 * Use Script Properties to store API_KEY securely.
 */
function api_analyzeWithGemini(prompt) {
  var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  
  if (!apiKey) {
    return "Error: Gemini API Key not configured in Script Properties.";
  }

  var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + apiKey;
  
  var payload = {
    "contents": [{
      "parts": [{
        "text": prompt
      }]
    }]
  };

  var options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  };

  try {
    var response = UrlFetchApp.fetch(url, options);
    var json = JSON.parse(response.getContentText());
    
    if (json.error) {
      return "AI Error: " + json.error.message;
    }
    
    // Extract text from Gemini response structure
    return json.candidates[0].content.parts[0].text;
  } catch (e) {
    return "Connection Error: " + e.toString();
  }
}
