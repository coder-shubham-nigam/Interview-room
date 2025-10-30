// This file generates the "driver" code to run the user's function
// It has to be custom-built for each problem.

function generateDriver(language, code, input, functionName) {
    if (language === 'cpp') {
        return cppDriver(code, input, functionName);
    } else if (language === 'python') {
        return pythonDriver(code, input, functionName);
    } else if (language === 'java') {
        return javaDriver(code, input, functionName);
    }
    throw new Error('Unsupported language');
}

// --- C++ Driver Generation ---
// --- C++ Driver Generation ---
function cppDriver(code, input, functionName) {
    let driverCode = '';
    // --- Problem-specific logic ---
    if (functionName === 'twoSum') {
        const { nums, target } = input;
        const numsStr = `{${nums.join(',')}}`;
        driverCode = `
            std::vector<int> nums = ${numsStr};
            int target = ${target};
            Solution sol;
            std::vector<int> result = sol.twoSum(nums, target);
            // Print vector as JSON-like string
            std::cout << "[";
            for (int i = 0; i < result.size(); ++i) {
                std::cout << result[i];
                if (i < result.size() - 1) std::cout << ",";
            }
            std::cout << "]" << std::endl;
        `;
    } else if (functionName === 'reverseString') {
        const { s } = input;
        const sStr = `{${s.map(c => `'${c}'`).join(',')}}`;
        driverCode = `
            std::vector<char> s = ${sStr};
            Solution sol;
            sol.reverseString(s);
            // Print vector as JSON-like string
            std::cout << "[";
            for (int i = 0; i < s.size(); ++i) {
                std::cout << "\\"" << s[i] << "\\"";
                if (i < s.size() - 1) std::cout << ",";
            }
            std::cout << "]" << std::endl;
        `;
    } else if (functionName === 'findLexSmallestString') {
        const { s, a, b } = input;
        driverCode = `
            std::string s = "${s}";
            int a = ${a};
            int b = ${b};
            Solution sol;
            std::string result = sol.findLexSmallestString(s, a, b);
            std::cout << "\\"" << result << "\\"";
        `;
    }
    // --- End problem-specific logic ---

    // THIS IS THE MODIFIED PART:
    const content = `
        #include <bits/stdc++.h> // Includes all standard libraries
        using namespace std;

        // --- User's Code ---
        ${code}
        // --- End User's Code ---

        int main() {
            ${driverCode}
            return 0;
        }
    `;
    return { name: 'main.cpp', content };
}

// --- Python Driver Generation ---
function pythonDriver(code, input, functionName) {
    let driverCode = '';
    // --- Problem-specific logic ---
    if (functionName === 'twoSum') {
        driverCode = `
nums = ${JSON.stringify(input.nums)}
target = ${JSON.stringify(input.target)}
print(json.dumps(sol.twoSum(nums, target)))
        `;
    } else if (functionName === 'reverseString') {
        driverCode = `
s = ${JSON.stringify(input.s)}
sol.reverseString(s) # Modifies in-place
print(json.dumps(s))
        `;
    } else if (functionName === 'findLexSmallestString') {
        driverCode = `
s = ${JSON.stringify(input.s)}
a = ${JSON.stringify(input.a)}
b = ${JSON.stringify(input.b)}
print(json.dumps(sol.findLexSmallestString(s, a, b)))
        `;
    }
    // --- End problem-specific logic ---
    
    const content = `
import json
from collections import deque
import heapq
import collections

# --- User's Code ---
${code}
# --- End User's Code ---

sol = Solution()
${driverCode}
    `;
    return { name: 'main.py', content };
}

// --- Java Driver Generation ---
function javaDriver(code, input, functionName) {
    let driverCode = '';
    // --- Problem-specific logic ---
    if (functionName === 'twoSum') {
        const { nums, target } = input;
        const numsStr = `{${nums.join(',')}}`;
        driverCode = `
            int[] nums = new int[]${numsStr};
            int target = ${target};
            int[] result = sol.twoSum(nums, target);
            System.out.println(java.util.Arrays.toString(result));
        `;
    } else if (functionName === 'reverseString') {
        const { s } = input;
        const sStr = `{${s.map(c => `'${c}'`).join(',')}}`;
        driverCode = `
            char[] s = new char[]${sStr};
            sol.reverseString(s); // Modifies in-place
            System.out.println(java.util.Arrays.toString(s));
        `;
    } else if (functionName === 'findLexSmallestString') {
        const { s, a, b } = input;
        driverCode = `
            String s = "${s}";
            int a = ${a};
            int b = ${b};
            String result = sol.findLexSmallestString(s, a, b);
            System.out.println(result); // Already a string
        `;
    }
    // --- End problem-specific logic ---

    const content = `
        import java.util.*;
        import java.io.*;

        // --- User's Code ---
        ${code}
        // --- End User's Code ---

        public class Main {
            public static void main(String[] args) {
                Solution sol = new Solution();
                ${driverCode}
            }
        }
    `;
    return { name: 'Main.java', content };
}

module.exports = { generateDriver };