// --- Hardcoded Problem Data ---
// This list MUST match the IDs in interview-room.html
const problems = [
    {
        id: 'two-sum',
        title: 'Two Sum'
    },
    {
        id: 'reverse-a-string',
        title: 'Reverse a String'
    },
    {
        id: 'valid-palindrome',
        title: 'Valid Palindrome'
    },
    {
        id: 'fizzbuzz',
        title: 'FizzBuzz'
    },
    {
        id: 'group-anagrams',
        title: 'Group Anagrams'
    },
    {
        id: 'lexicographically-smallest-string',
        title: 'Lexicographically Smallest String'
    }
];

// --- Function to Render Problems ---
function renderProblems() {
    const problemList = document.getElementById('problem-list');
    
    // Clear any existing content
    problemList.innerHTML = '';

    // Create a link for each problem
    problems.forEach(problem => {
        // Create the list item element
        const listItem = document.createElement('li');
        listItem.className = 'problem-item';

        // Create the anchor tag for navigation
        const link = document.createElement('a');
        
        //
        // --- THIS IS THE MOST IMPORTANT LINE ---
        // It correctly builds the unique URL for each problem.
        //
        // This is the new fix
link.href = `interview-room.html#problem=${problem.id}`;
        
        link.textContent = problem.title;
        
        // Add the link to the list item, and the list item to the list
        listItem.appendChild(link);
        problemList.appendChild(listItem);
    });
}

// --- Initial Load ---
// Render the problems when the page loads
document.addEventListener('DOMContentLoaded', renderProblems);