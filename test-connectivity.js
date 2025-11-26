// Simple test script to verify connectivity validation
// This can be run in the browser console

// Test cases for connectivity validation
const testCases = [
  {
    name: "Valid connected shape (L-shape)",
    shape: [
      [1, 0],
      [1, 0],
      [1, 1]
    ],
    expected: true
  },
  {
    name: "Valid diagonally connected shape",
    shape: [
      [1, 0],
      [0, 1]
    ],
    expected: true
  },
  {
    name: "Invalid disconnected shape",
    shape: [
      [1, 0, 1],
      [0, 0, 0]
    ],
    expected: false
  },
  {
    name: "Valid complex connected shape",
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 1]
    ],
    expected: true
  },
  {
    name: "Invalid separated blocks",
    shape: [
      [1, 0, 0, 1],
      [0, 0, 0, 0]
    ],
    expected: false
  },
  {
    name: "Valid single block",
    shape: [
      [1]
    ],
    expected: true
  },
  {
    name: "Valid line shape",
    shape: [
      [1, 1, 1, 1]
    ],
    expected: true
  }
];

console.log("Testing connectivity validation function...");
console.log("Open the shape editor and try to create these shapes to test the validation:");
console.log("");

testCases.forEach((testCase, index) => {
  console.log(`${index + 1}. ${testCase.name}`);
  console.log(`   Shape: ${JSON.stringify(testCase.shape)}`);
  console.log(`   Expected result: ${testCase.expected ? "Valid (should save)" : "Invalid (should show error)"}`);
  console.log("");
});

console.log("To test manually:");
console.log("1. Open the game in browser");
console.log("2. Click 'Custom Shapes' button");
console.log("3. Click 'New Shape'");
console.log("4. Draw each test shape in the editor");
console.log("5. Click 'Save Shape' and check if validation works correctly");