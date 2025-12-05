
function compareTables(result, output) {
    console.log("result", result);
    console.log("output", output);
    if(!result || !output || result.length == 0 || output.length == 0) {
        return false;
    }
    let outputColumns = Object.keys(output[0]).sort();
    let resultColumns = Object.keys(result[0]).sort();
    // Check for wrong no. of rows 
    if (result.length != output.length) {
        console.log("Mismatched row lengths");
        return false;
    }

    // Check for wrong no. of columns
    if (outputColumns.length != resultColumns.length) {
        console.log("Mismatched column lengths");
        return false;
    }

    console.log("names", outputColumns);
    for (let i = 0; i < output.length; i++) {
        console.log("row", result[i], output[i])
        for (let j = 0; j < outputColumns.length; j++) {
            // Check for mismatched columns
            if (result[i][outputColumns[j]] === undefined) {
                console.log("Mismatched column names");
                return false;
            }

            // Check for inaccurate value
            if (result[i][outputColumns[j]] != output[i][outputColumns[j]]) {
                console.log("Mismatched values");
                return false;
            }
        };
    }
    return true;
}

module.exports = {
    compareTables
}