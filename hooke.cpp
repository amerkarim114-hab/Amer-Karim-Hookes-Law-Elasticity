#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <regex>
#include <stdexcept>
#include <string>
#include <vector>

namespace hooke {
using Values = std::vector<double>;
constexpr double pi = 3.14159265358979323846;

double energy(double k, double x) { return 0.5 * k * x * x; }
Values stretch(double k, double f) {
    const double x = f / k;
    return {x, energy(k, x)};
}
Values combine(const Values& stiffnesses) {
    const double smallest = *std::min_element(stiffnesses.begin(), stiffnesses.end());
    double parallel = 0, relative = 0;
    for (double k : stiffnesses) {
        parallel += k;
        relative += smallest / k;
    }
    return {parallel, smallest / relative};
}

Values calculate(const std::string& mode, const Values& v) {
    const auto require = [](bool valid) {
        if (!valid) throw std::invalid_argument("INVALID_INPUT");
    };
    for (double x : v) require(std::isfinite(x));
    Values result;
    if (mode == "spring") {
        require(v.size() == 2 && v[0] != 0 && v[1] != 0);
        const double k = std::abs(v[0] / v[1]);
        result = {k, energy(k, v[1]), 0.5 * std::abs(v[0]) * std::abs(v[1])};
    } else if (mode == "extension") {
        require(v.size() == 2 && v[0] > 0);
        result = stretch(v[0], v[1]);
    } else if (mode == "springs") {
        require(!v.empty() && v.size() <= 1000);
        for (double k : v) require(k > 0);
        result = combine(v);
    } else if (mode == "pair") {
        require(v.size() == 3 && v[0] > 0 && v[1] > 0);
        const auto k = combine({v[0], v[1]});
        const auto p = stretch(k[0], v[2]), s = stretch(k[1], v[2]);
        result = {k[0], k[1], p[0], s[0], p[1], s[1], p[1] + s[1]};
    } else if (mode == "wire") {
        require(v.size() == 4 && v[1] > 0 && v[2] > 0 && v[3] > 0);
        const double force = std::abs(v[0]), radius = v[1] / 2;
        const double area = pi * (radius * radius), stress = force / area, strain = v[3] / v[2];
        const double modulus = stress / strain;
        result = {area, stress, strain, modulus, modulus / 1000,
                  force * v[2] / (area * v[3]) / 1000, force / v[3]};
    } else if (mode == "work") {
        require(v.size() == 3 && v[0] > 0);
        result = {energy(v[0], v[2]) - energy(v[0], v[1])};
    } else {
        throw std::invalid_argument("UNKNOWN_MODE");
    }
    for (double x : result)
        if (!std::isfinite(x)) throw std::range_error("OUT_OF_RANGE");
    if ((mode == "spring" && result[0] == 0) ||
        ((mode == "pair" || mode == "springs") && result[1] == 0)) throw std::range_error("OUT_OF_RANGE");
    return result;
}
}

void run_line(const std::string& line) {
    std::istringstream stream(line);
    std::string mode, token;
    if (!(stream >> mode)) return;
    hooke::Values values;
    static const std::regex number(R"([+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)");
    try {
        while (stream >> token) {
            if (!std::regex_match(token, number)) throw std::invalid_argument("INVALID_INPUT");
            values.push_back(std::strtod(token.c_str(), nullptr));
        }
    } catch (const std::exception&) {
        std::cout << "ERROR INVALID_INPUT\n";
        return;
    }
    try {
        const auto result = hooke::calculate(mode, values);
        std::cout << "OK";
        for (double value : result) std::cout << ' ' << std::setprecision(15) << value;
        std::cout << '\n';
    } catch (const std::exception& error) {
        std::cout << "ERROR " << error.what() << '\n';
    }
}

int main(int argc, char* argv[]) {
    if (argc > 1) {
        std::string line = argv[1];
        for (int i = 2; i < argc; ++i) line += std::string(" ") + argv[i];
        run_line(line);
    } else {
        for (std::string line; std::getline(std::cin, line);) run_line(line);
    }
}
