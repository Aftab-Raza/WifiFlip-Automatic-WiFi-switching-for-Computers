#include "wlan.h"
#include <system_error>

namespace {
QString describe(DWORD code) {
    if (code == ERROR_ACCESS_DENIED)
        return QStringLiteral("Access denied. Check Windows Settings > Privacy & security > Location and desktop app access.");
    return QString::fromLocal8Bit(std::system_category().message(code).c_str())
        + QStringLiteral(" (%1)").arg(code);
}
template<class T> struct WlanBuffer {
    T* data = nullptr;
    ~WlanBuffer() { if (data) WlanFreeMemory(data); }
};
}
Wlan::~Wlan() {
    if (handle) WlanCloseHandle(handle, nullptr);
}

NetworkState Wlan::read() {
    NetworkState state;
    DWORD version = 0;
    DWORD result = ERROR_SUCCESS;
    if (!handle) result = WlanOpenHandle(2, nullptr, &version, &handle);
    WlanBuffer<WLAN_INTERFACE_INFO_LIST> adapters;
    if (!result) result = WlanEnumInterfaces(handle, nullptr, &adapters.data);
    if (result) { state.error = describe(result); return state; }
    if (adapters.data->dwNumberOfItems != 1) {
        state.error = adapters.data->dwNumberOfItems == 0
            ? "No Wi-Fi adapter available." : "This version requires one enabled Wi-Fi adapter.";
        return state;
    }
    const auto& adapter = adapters.data->InterfaceInfo[0];
    state.adapter = adapter.InterfaceGuid;
    if (adapter.isState == wlan_interface_state_connected) {
        DWORD size = 0;
        WlanBuffer<void> association;
        result = WlanQueryInterface(handle, &state.adapter, wlan_intf_opcode_current_connection,
                                    nullptr, &size, &association.data, nullptr);
        if (result) { state.error = describe(result); return state; }
        state.current = QString::fromWCharArray(
            static_cast<WLAN_CONNECTION_ATTRIBUTES*>(association.data)->strProfileName);
    }
    WlanBuffer<WLAN_PROFILE_INFO_LIST> profiles;
    result = WlanGetProfileList(handle, &state.adapter, nullptr, &profiles.data);
    if (result) { state.error = describe(result); return state; }
    for (DWORD i = 0; i < profiles.data->dwNumberOfItems; ++i)
        state.saved.append(QString::fromWCharArray(profiles.data->ProfileInfo[i].strProfileName));
    WlanBuffer<WLAN_AVAILABLE_NETWORK_LIST> networks;
    result = WlanGetAvailableNetworkList(handle, &state.adapter, 0, nullptr, &networks.data);
    if (result) { state.error = describe(result); return state; }
    for (DWORD i = 0; i < networks.data->dwNumberOfItems; ++i) {
        const auto& net = networks.data->Network[i];
        if (net.strProfileName[0] && net.bNetworkConnectable)
            state.visible.insert(QString::fromWCharArray(net.strProfileName));
    }
    return state;
}

QString Wlan::scan(const GUID& adapter) {
    DWORD result = WlanScan(handle, &adapter, nullptr, nullptr, nullptr);
    return result ? describe(result) : QString{};
}

QString Wlan::connectProfile(const GUID& adapter, const QString& profile) {
    WLAN_CONNECTION_PARAMETERS params{};
    params.wlanConnectionMode = wlan_connection_mode_profile;
    params.strProfile = reinterpret_cast<LPCWSTR>(profile.utf16());
    params.dot11BssType = dot11_BSS_type_any;
    DWORD result = WlanConnect(handle, &adapter, &params, nullptr);
    return result ? describe(result) : QString{};
}
