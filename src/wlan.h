#pragma once
#include <QStringList>
#include <QSet>
#include <windows.h>
#include <wlanapi.h>

struct NetworkState {
    GUID adapter{};
    QString current;
    QStringList saved;
    QSet<QString> visible;
    QString error;
};

class Wlan {
public:
    Wlan() = default;
    Wlan(const Wlan&) = delete;
    ~Wlan();
    NetworkState read();
    QString scan(const GUID& adapter);
    QString connectProfile(const GUID& adapter, const QString& profile);
private:
    HANDLE handle = nullptr;
};
